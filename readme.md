# 学校食堂就餐预约系统 - 后端API

这是学校食堂就餐预约系统的后端API服务，负责处理前端请求，与MySQL数据库交互，并提供数据存储和认证功能。

## 项目概述

该系统旨在解决学校食堂就餐高峰期拥挤问题，通过预约机制合理分配就餐人数，提升就餐体验。系统分为三个主要角色：学生、老师和管理员，每个角色拥有不同的功能权限。

## 技术栈

- Node.js
- Express.js
- MySQL
- JWT (JSON Web Token) 认证
- CORS 跨域支持
- dotenv 环境变量管理

## 功能说明

### 1. 认证功能

- 教师登录
- 管理员登录
- JWT令牌生成与验证
- 密码加密存储

### 2. 预约管理

- 创建预约
- 获取个人预约记录
- 获取所有预约记录
- 删除预约记录

### 3. 菜谱管理

- 获取菜谱信息
- 更新菜谱信息

### 4. 统计功能

- 获取就餐统计数据
- 按日期和时段统计预约人数

### 5. 系统设置

- 修改教师密码
- 系统初始化（清空预约数据）

## 安装步骤

### 1. 克隆项目

```bash
git clone <repository-url>
cd canteen-reservation-backend
```

### 2. 安装依赖

```bash
npm install
```

### 3. 配置环境变量

创建`.env`文件，添加以下内容：

```
PORT=3000
MYSQL_HOST=localhost
MYSQL_USER=root
MYSQL_PASSWORD=your_password
MYSQL_DATABASE=canteen_reservation
JWT_SECRET=your_jwt_secret_key
```

### 4. 数据库设置

1. 创建MySQL数据库：

```sql
CREATE DATABASE canteen_reservation;
```

2. 导入数据库表结构：

```bash
mysql -u root -p canteen_reservation < db.sql
```

### 5. 启动服务

```bash
npm start
```

服务将在 http://localhost:3000 运行。

## API文档

### 认证接口

#### 教师登录

- **URL**: `/api/auth/teacher/login`
- **Method**: `POST`
- **Body**:
  ```json
  {
    "password": "string"
  }
  ```
- **Success Response**:
  - **Code**: 200
  - **Content**:
    ```json
    {
      "success": true,
      "token": "jwt_token_here",
      "user": {
        "id": 1,
        "role": "teacher"
      }
    }
    ```
- **Error Response**:
  - **Code**: 401
  - **Content**:
    ```json
    {
      "success": false,
      "message": "密码错误"
    }
    ```

#### 管理员登录

- **URL**: `/api/auth/admin/login`
- **Method**: `POST`
- **Body**:
  ```json
  {
    "username": "string",
    "password": "string"
  }
  ```
- **Success Response**:
  - **Code**: 200
  - **Content**:
    ```json
    {
      "success": true,
      "token": "jwt_token_here",
      "user": {
        "id": 1,
        "username": "admin",
        "role": "admin"
      }
    }
    ```
- **Error Response**:
  - **Code**: 401
  - **Content**:
    ```json
    {
      "success": false,
      "message": "用户名或密码错误"
    }
    ```

### 预约接口

#### 创建预约

- **URL**: `/api/reservations`
- **Method**: `POST`
- **Headers**: `Authorization: Bearer {jwt_token}`
- **Body**:
  ```json
  {
    "date": "2023-11-20",
    "timeSlot": "11:30-12:00",
    "name": "学生姓名",
    "class": "班级",
    "phone": "手机号"
  }
  ```
- **Success Response**:
  - **Code**: 201
  - **Content**:
    ```json
    {
      "success": true,
      "message": "预约成功",
      "data": {
        "id": 1,
        "userId": 1,
        "userRole": "student",
        "date": "2023-11-20",
        "timeSlot": "11:30-12:00",
        "name": "学生姓名",
        "class": "班级",
        "phone": "手机号",
        "createdAt": "2023-11-19T08:30:00Z"
      }
    }
    ```

#### 获取个人预约记录

- **URL**: `/api/reservations/my`
- **Method**: `GET`
- **Headers**: `Authorization: Bearer {jwt_token}`
- **Success Response**:
  - **Code**: 200
  - **Content**:
    ```json
    {
      "success": true,
      "data": [
        {
          "id": 1,
          "date": "2023-11-20",
          "timeSlot": "11:30-12:00",
          "name": "学生姓名",
          "class": "班级",
          "phone": "手机号",
          "createdAt": "2023-11-19T08:30:00Z"
        }
      ]
    }
    ```

#### 获取所有预约记录（管理员）

- **URL**: `/api/reservations`
- **Method**: `GET`
- **Headers**: `Authorization: Bearer {jwt_token}`
- **Query Parameters**:
  - `date` (可选): 筛选特定日期的预约
  - `page` (可选): 页码，默认1
  - `limit` (可选): 每页数量，默认10
- **Success Response**:
  - **Code**: 200
  - **Content**:
    ```json
    {
      "success": true,
      "data": [
        {
          "id": 1,
          "userId": 1,
          "userRole": "student",
          "date": "2023-11-20",
          "timeSlot": "11:30-12:00",
          "name": "学生姓名",
          "class": "班级",
          "phone": "手机号",
          "createdAt": "2023-11-19T08:30:00Z"
        }
      ],
      "pagination": {
        "total": 100,
        "page": 1,
        "limit": 10,
        "pages": 10
      }
    }
    ```

#### 删除预约记录（管理员）

- **URL**: `/api/reservations/:id`
- **Method**: `DELETE`
- **Headers**: `Authorization: Bearer {jwt_token}`
- **Success Response**:
  - **Code**: 200
  - **Content**:
    ```json
    {
      "success": true,
      "message": "预约已删除"
    }
    ```

### 菜谱接口

#### 获取菜谱

- **URL**: `/api/menu`
- **Method**: `GET`
- **Success Response**:
  - **Code**: 200
  - **Content**:
    ```json
    {
      "success": true,
      "data": {
        "monday": {
          "breakfast": ["粥", "包子", "鸡蛋"],
          "lunch": ["米饭", "鱼香肉丝", "炒青菜", "西红柿蛋汤"],
          "dinner": ["面条", "红烧肉", "凉拌黄瓜"]
        },
        // 其他日期...
      }
    }
    ```

#### 更新菜谱（管理员）

- **URL**: `/api/menu`
- **Method**: `PUT`
- **Headers**: `Authorization: Bearer {jwt_token}`
- **Body**:
  ```json
  {
    "monday": {
      "breakfast": ["粥", "包子", "鸡蛋"],
      "lunch": ["米饭", "鱼香肉丝", "炒青菜", "西红柿蛋汤"],
      "dinner": ["面条", "红烧肉", "凉拌黄瓜"]
    },
    // 其他日期...
  }
  ```
- **Success Response**:
  - **Code**: 200
  - **Content**:
    ```json
    {
      "success": true,
      "message": "菜谱更新成功",
      "data": {
        // 更新后的菜谱
      }
    }
    ```

### 统计接口

#### 获取就餐统计数据

- **URL**: `/api/stats`
- **Method**: `GET`
- **Headers**: `Authorization: Bearer {jwt_token}`
- **Query Parameters**:
  - `date` (可选): 筛选特定日期的统计数据
- **Success Response**:
  - **Code**: 200
  - **Content**:
    ```json
    {
      "success": true,
      "data": {
        "totalReservations": 150,
        "byDate": [
          {
            "date": "2023-11-20",
            "count": 50
          },
          // 其他日期...
        ],
        "byTimeSlot": [
          {
            "timeSlot": "11:30-12:00",
            "count": 60
          },
          // 其他时段...
        ]
      }
    }
    ```

### 系统设置接口

#### 修改教师密码（管理员）

- **URL**: `/api/settings/teacher-password`
- **Method**: `PUT`
- **Headers**: `Authorization: Bearer {jwt_token}`
- **Body**:
  ```json
  {
    "newPassword": "new_password"
  }
  ```
- **Success Response**:
  - **Code**: 200
  - **Content**:
    ```json
    {
      "success": true,
      "message": "教师密码已更新"
    }
    ```

#### 系统初始化（管理员）

- **URL**: `/api/settings/initialize`
- **Method**: `POST`
- **Headers**: `Authorization: Bearer {jwt_token}`
- **Success Response**:
  - **Code**: 200
  - **Content**:
    ```json
    {
      "success": true,
      "message": "系统已初始化，所有预约数据已清除"
    }
    ```

## 数据库结构

### 主要表结构

1. **users** - 用户表
   - `id` (INT, PK) - 用户ID
   - `username` (VARCHAR) - 用户名（管理员）
   - `password` (VARCHAR) - 加密密码
   - `role` (ENUM) - 角色（'teacher', 'admin'）
   - `createdAt` (TIMESTAMP) - 创建时间
   - `updatedAt` (TIMESTAMP) - 更新时间

2. **reservations** - 预约表
   - `id` (INT, PK) - 预约ID
   - `userId` (INT) - 用户ID（关联users表，学生预约为0）
   - `userRole` (ENUM) - 用户角色（'student', 'teacher'）
   - `date` (DATE) - 预约日期
   - `timeSlot` (VARCHAR) - 预约时段
   - `name` (VARCHAR) - 学生姓名
   - `class` (VARCHAR) - 学生班级
   - `phone` (VARCHAR) - 学生手机号
   - `createdAt` (TIMESTAMP) - 创建时间
   - `updatedAt` (TIMESTAMP) - 更新时间

3. **menu** - 菜谱表
   - `id` (INT, PK) - 菜谱ID
   - `content` (JSON) - 菜谱内容（JSON格式）
   - `updatedAt` (TIMESTAMP) - 更新时间

## 安全考虑

- 使用JWT进行身份验证，令牌有效期为24小时
- 密码使用bcrypt进行加密存储
- 所有API端点（除登录外）都需要身份验证
- 基于角色的访问控制，确保用户只能访问其权限范围内的资源
- 输入验证和清理，防止SQL注入和XSS攻击

## 部署建议

1. 使用PM2进行Node.js应用的进程管理
2. 配置Nginx作为反向代理，处理SSL终止和静态资源服务
3. 使用环境变量存储敏感信息，不要硬编码在代码中
4. 定期备份数据库
5. 考虑使用Docker容器化应用，简化部署和扩展

## 未来计划

1. 添加支付功能，支持在线支付餐费
2. 实现推送通知，提醒用户预约信息和菜谱更新
3. 添加菜品评价功能，收集用户反馈
4. 优化统计分析，提供更详细的就餐数据报告
5. 支持多食堂管理，满足大型学校需求

## 联系方式

如有任何问题或建议，请联系系统管理员。
