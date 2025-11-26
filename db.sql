-- 创建用户表
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY COMMENT '用户ID',
  username VARCHAR(50) NOT NULL COMMENT '用户名',
  password VARCHAR(255) NOT NULL COMMENT '密码',
  role ENUM('admin', 'teacher') NOT NULL COMMENT '角色：admin-管理员，teacher-教师',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  UNIQUE KEY uk_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

-- 创建菜谱表
CREATE TABLE IF NOT EXISTS menus (
  id INT AUTO_INCREMENT PRIMARY KEY COMMENT '菜谱ID',
  date DATE NOT NULL COMMENT '日期',
  meal_type ENUM('breakfast', 'lunch', 'dinner') NOT NULL COMMENT '餐次：breakfast-早餐，lunch-午餐，dinner-晚餐',
  dishes JSON NOT NULL COMMENT '菜品列表，JSON格式',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  UNIQUE KEY uk_date_meal_type (date, meal_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='菜谱表';

-- 创建预约表
CREATE TABLE IF NOT EXISTS reservations (
  id INT AUTO_INCREMENT PRIMARY KEY COMMENT '预约ID',
  student_name VARCHAR(50) NOT NULL COMMENT '学生姓名',
  student_class VARCHAR(50) NOT NULL COMMENT '学生班级',
  student_phone VARCHAR(20) NOT NULL COMMENT '学生手机号',
  date DATE NOT NULL COMMENT '预约日期',
  meal_type ENUM('breakfast', 'lunch', 'dinner') NOT NULL COMMENT '餐次：breakfast-早餐，lunch-午餐，dinner-晚餐',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  KEY idx_date_meal_type (date, meal_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='预约表';

-- 插入默认数据
-- 插入管理员用户（密码：123456，已加密）
INSERT INTO users (username, password, role) VALUES 
('admin', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin');

-- 插入默认教师密码（密码：123456，已加密）
INSERT INTO users (username, password, role) VALUES 
('teacher', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'teacher');

-- 插入默认菜谱数据
INSERT INTO menus (date, meal_type, dishes) VALUES 
('2025-11-26', 'breakfast', '["粥", "包子", "鸡蛋", "小菜"]'),
('2025-11-26', 'lunch', '["米饭", "红烧肉", "炒青菜", "番茄蛋汤"]'),
('2025-11-26', 'dinner', '["面条", "饺子", "凉拌黄瓜"]'),
('2025-11-27', 'breakfast', '["豆浆", "油条", "鸡蛋", "小菜"]'),
('2025-11-27', 'lunch', '["米饭", "鱼香肉丝", "炒西兰花", "紫菜蛋汤"]'),
('2025-11-27', 'dinner', '["馒头", "炒菜", "汤"]');
