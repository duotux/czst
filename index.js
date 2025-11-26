require('dotenv').config();
const express = require('express');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');

const app = express();
app.use(cors());
// 添加静态文件服务
const path = require('path');
app.use(express.static(path.join(__dirname, 'public')));

// 添加根路径路由，指向index.html
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});
app.use(express.json());

// 创建数据库连接池
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// 连接数据库
async function connectDB() {
  try {
    const connection = await pool.getConnection();
    console.log('Connected to MySQL database');
    connection.release();
  } catch (error) {
    console.error('Error connecting to MySQL database:', error);
    process.exit(1);
  }
}

// JWT认证中间件
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ message: '未提供认证令牌' });
  }
  
  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: '认证令牌无效或已过期' });
    }
    req.user = user;
    next();
  });
}

// 角色授权中间件
function authorize(roles = []) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: '未认证' });
    }
    
    if (roles.length && !roles.includes(req.user.role)) {
      return res.status(403).json({ message: '权限不足' });
    }
    
    next();
  };
}

// 登录接口
app.post('/api/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    // 查询用户
    const [rows] = await pool.execute(
      'SELECT * FROM users WHERE username = ?',
      [username]
    );
    
    if (rows.length === 0) {
      return res.status(401).json({ message: '用户名或密码错误' });
    }
    
    const user = rows[0];
    
    // 验证密码
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: '用户名或密码错误' });
    }
    
    // 生成JWT令牌
    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );
    
    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 获取当前登录用户信息
app.get('/api/me', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT id, username, role FROM users WHERE id = ?',
      [req.user.id]
    );
    
    if (rows.length === 0) {
      return res.status(404).json({ message: '用户不存在' });
    }
    
    res.json(rows[0]);
  } catch (error) {
    console.error('Get user info error:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 获取菜谱列表
app.get('/api/menus', async (req, res) => {
  try {
    const { date, meal_type } = req.query;
    let query = 'SELECT * FROM menus';
    const params = [];
    
    if (date && meal_type) {
      query += ' WHERE date = ? AND meal_type = ?';
      params.push(date, meal_type);
    } else if (date) {
      query += ' WHERE date = ?';
      params.push(date);
    } else if (meal_type) {
      query += ' WHERE meal_type = ?';
      params.push(meal_type);
    }
    
    const [rows] = await pool.execute(query, params);
    res.json(rows);
  } catch (error) {
    console.error('Get menus error:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 添加或更新菜谱
app.post('/api/menus', authenticateToken, authorize(['admin']), async (req, res) => {
  try {
    const { date, meal_type, dishes } = req.body;
    
    // 检查是否已存在该日期和餐次的菜谱
    const [existingMenus] = await pool.execute(
      'SELECT * FROM menus WHERE date = ? AND meal_type = ?',
      [date, meal_type]
    );
    
    if (existingMenus.length > 0) {
      // 更新现有菜谱
      await pool.execute(
        'UPDATE menus SET dishes = ? WHERE date = ? AND meal_type = ?',
        [JSON.stringify(dishes), date, meal_type]
      );
      res.json({ message: '菜谱更新成功' });
    } else {
      // 添加新菜谱
      await pool.execute(
        'INSERT INTO menus (date, meal_type, dishes) VALUES (?, ?, ?)',
        [date, meal_type, JSON.stringify(dishes)]
      );
      res.json({ message: '菜谱添加成功' });
    }
  } catch (error) {
    console.error('Add/update menu error:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 删除菜谱
app.delete('/api/menus/:date/:meal_type', authenticateToken, authorize(['admin']), async (req, res) => {
  try {
    const { date, meal_type } = req.params;
    
    await pool.execute(
      'DELETE FROM menus WHERE date = ? AND meal_type = ?',
      [date, meal_type]
    );
    
    res.json({ message: '菜谱删除成功' });
  } catch (error) {
    console.error('Delete menu error:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 创建预约
app.post('/api/reservations', async (req, res) => {
  try {
    const { student_name, student_class, student_phone, date, meal_type } = req.body;
    
    // 检查必填字段
    if (!student_name || !student_class || !student_phone || !date || !meal_type) {
      return res.status(400).json({ message: '请填写所有必填字段' });
    }
    
    // 添加预约
    await pool.execute(
      'INSERT INTO reservations (student_name, student_class, student_phone, date, meal_type) VALUES (?, ?, ?, ?, ?)',
      [student_name, student_class, student_phone, date, meal_type]
    );
    
    res.json({ message: '预约成功' });
  } catch (error) {
    console.error('Create reservation error:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 获取预约列表
app.get('/api/reservations', authenticateToken, async (req, res) => {
  try {
    const { date, meal_type } = req.query;
    let query = 'SELECT * FROM reservations';
    const params = [];
    
    if (date && meal_type) {
      query += ' WHERE date = ? AND meal_type = ?';
      params.push(date, meal_type);
    } else if (date) {
      query += ' WHERE date = ?';
      params.push(date);
    } else if (meal_type) {
      query += ' WHERE meal_type = ?';
      params.push(meal_type);
    }
    
    const [rows] = await pool.execute(query, params);
    res.json(rows);
  } catch (error) {
    console.error('Get reservations error:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 获取预约统计
app.get('/api/reservations/stats', authenticateToken, authorize(['admin', 'teacher']), async (req, res) => {
  try {
    const { date } = req.query;
    let query = `
      SELECT date, meal_type, COUNT(*) as count 
      FROM reservations 
    `;
    const params = [];
    
    if (date) {
      query += ' WHERE date = ?';
      params.push(date);
    }
    
    query += ' GROUP BY date, meal_type';
    
    const [rows] = await pool.execute(query, params);
    res.json(rows);
  } catch (error) {
    console.error('Get reservation stats error:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 更新教师密码
app.put('/api/teacher-password', authenticateToken, authorize(['admin']), async (req, res) => {
  try {
    const { new_password } = req.body;
    
    if (!new_password) {
      return res.status(400).json({ message: '请提供新密码' });
    }
    
    // 加密新密码
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(new_password, salt);
    
    // 更新教师密码
    await pool.execute(
      'UPDATE users SET password = ? WHERE role = ?',
      [hashedPassword, 'teacher']
    );
    
    res.json({ message: '教师密码更新成功' });
  } catch (error) {
    console.error('Update teacher password error:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 初始化数据库（执行SQL文件）
app.get('/api/init-db', async (req, res) => {
  try {
    const fs = require('fs');
    const path = require('path');
    const sql = fs.readFileSync(path.join(__dirname, 'db.sql'), 'utf8');
    
    // 分割SQL语句（优化分割逻辑，避免注释和空行问题）
    const sqlStatements = sql
      .replace(/--.*$/gm, '') // 移除单行注释
      .replace(/\s+/g, ' ') // 合并空格
      .split(';')
      .map(statement => statement.trim())
      .filter(statement => statement.length > 0);
    
    // 使用query方法执行DDL语句（非预处理）
    for (const statement of sqlStatements) {
      await pool.query(statement); // 这里将execute改为query
    }
    
    res.json({ message: '数据库初始化成功' });
  } catch (error) {
    console.error('Initialize database error:', error);
    res.status(500).json({ message: '数据库初始化失败' });
  }
});

// 启动服务器
const PORT = process.env.PORT || 3000;
app.listen(PORT, async () => {
  await connectDB();
  console.log(`Server running on port ${PORT}`);
});
