// API基础路径
const API_BASE_URL = ''; // 空字符串表示与当前域名相同

// DOM元素
const loginModal = document.getElementById('loginModal');
const loginForm = document.getElementById('loginForm');
const loginBtn = document.getElementById('loginBtn');
const logoutBtn = document.getElementById('logoutBtn');
const adminLink = document.getElementById('adminLink');
const navLinks = document.querySelectorAll('.nav-link');
const pages = document.querySelectorAll('.page');
const adminTabs = document.querySelectorAll('.admin-tab');
const adminContents = document.querySelectorAll('.admin-content');

// 初始化页面
document.addEventListener('DOMContentLoaded', () => {
    // 检查登录状态
    checkLoginStatus();
    
    // 默认加载当天菜谱
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('menuDate').value = today;
    loadMenus(today);
    
    // 绑定导航切换事件
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const pageId = link.getAttribute('data-page') + 'Page';
            
            // 更新导航激活状态
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            
            // 显示对应页面
            pages.forEach(page => page.style.display = 'none');
            document.getElementById(pageId).style.display = 'block';
        });
    });
    
    // 绑定管理员标签切换事件
    adminTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const tabId = tab.getAttribute('data-tab');
            
            // 更新标签激活状态
            adminTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            
            // 显示对应内容
            adminContents.forEach(content => content.style.display = 'none');
            document.getElementById(tabId).style.display = 'block';
        });
    });
    
    // 绑定登录按钮事件
    loginBtn.addEventListener('click', () => {
        loginModal.style.display = 'flex';
    });
    
    // 关闭模态框
    document.querySelector('.close-btn').addEventListener('click', () => {
        loginModal.style.display = 'none';
    });
    
    // 点击模态框外部关闭
    window.addEventListener('click', (e) => {
        if (e.target === loginModal) {
            loginModal.style.display = 'none';
        }
    });
    
    // 登录表单提交
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        
        try {
            const response = await fetch(`${API_BASE_URL}/api/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });
            
            const data = await response.json();
            
            if (response.ok) {
                // 保存token和用户信息
                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify(data.user));
                loginModal.style.display = 'none';
                checkLoginStatus();
                alert('登录成功');
            } else {
                alert(data.message || '登录失败');
            }
        } catch (error) {
            console.error('登录错误:', error);
            alert('登录失败，请重试');
        }
    });
    
    // 退出登录
    logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        checkLoginStatus();
        alert('已退出登录');
    });
    
    // 加载菜谱按钮
    document.getElementById('loadMenuBtn').addEventListener('click', () => {
        const date = document.getElementById('menuDate').value;
        if (date) loadMenus(date);
    });
    
    // 提交预约
    document.getElementById('reservationForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const reservationData = {
            student_name: document.getElementById('studentName').value,
            student_class: document.getElementById('studentClass').value,
            student_phone: document.getElementById('studentPhone').value,
            date: document.getElementById('reservationDate').value,
            meal_type: document.getElementById('mealType').value
        };
        
        try {
            const response = await fetch(`${API_BASE_URL}/api/reservations`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(reservationData)
            });
            
            const data = await response.json();
            
            if (response.ok) {
                alert('预约成功');
                reservationForm.reset();
            } else {
                alert(data.message || '预约失败');
            }
        } catch (error) {
            console.error('预约错误:', error);
            alert('预约失败，请重试');
        }
    });
    
    // 保存菜谱
    document.getElementById('menuForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const token = localStorage.getItem('token');
        if (!token) {
            alert('请先登录');
            return;
        }
        
        const dishes = document.getElementById('dishesInput').value.split(',').map(d => d.trim());
        const menuData = {
            date: document.getElementById('menuFormDate').value,
            meal_type: document.getElementById('menuFormMealType').value,
            dishes: dishes
        };
        
        try {
            const response = await fetch(`${API_BASE_URL}/api/menus`, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(menuData)
            });
            
            const data = await response.json();
            
            if (response.ok) {
                alert(data.message);
                menuForm.reset();
            } else {
                alert(data.message || '保存失败');
            }
        } catch (error) {
            console.error('保存菜谱错误:', error);
            alert('保存失败，请重试');
        }
    });
    
    // 加载预约列表
    document.getElementById('filterReservationsBtn').addEventListener('click', () => {
        const date = document.getElementById('reservationFilterDate').value;
        loadReservations(date);
    });
    
    // 加载统计数据
    document.getElementById('loadStatsBtn').addEventListener('click', () => {
        const date = document.getElementById('statsDate').value;
        loadStats(date);
    });
    
    // 更新教师密码
    document.getElementById('passwordForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const token = localStorage.getItem('token');
        if (!token) {
            alert('请先登录');
            return;
        }
        
        const newPassword = document.getElementById('newPassword').value;
        
        try {
            const response = await fetch(`${API_BASE_URL}/api/teacher-password`, {
                method: 'PUT',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ new_password: newPassword })
            });
            
            const data = await response.json();
            
            if (response.ok) {
                alert(data.message);
                passwordForm.reset();
            } else {
                alert(data.message || '更新失败');
            }
        } catch (error) {
            console.error('更新密码错误:', error);
            alert('更新失败，请重试');
        }
    });
});

// 检查登录状态
function checkLoginStatus() {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    
    if (token) {
        loginBtn.style.display = 'none';
        logoutBtn.style.display = 'block';
        
        // 管理员和教师显示管理中心
        if (user.role === 'admin' || user.role === 'teacher') {
            adminLink.style.display = 'block';
        } else {
            adminLink.style.display = 'none';
        }
    } else {
        loginBtn.style.display = 'block';
        logoutBtn.style.display = 'none';
        adminLink.style.display = 'none';
    }
}

// 加载菜谱
async function loadMenus(date) {
    try {
        const response = await fetch(`${API_BASE_URL}/api/menus?date=${date}`);
        const menus = await response.json();
        
        const menuList = document.getElementById('menuList');
        menuList.innerHTML = '';
        
        if (menus.length === 0) {
            menuList.innerHTML = '<p>暂无菜谱数据</p>';
            return;
        }
        
        // 按餐次分组显示
        const mealTypes = {
            breakfast: '早餐',
            lunch: '午餐',
            dinner: '晚餐'
        };
        
        menus.forEach(menu => {
            const menuItem = document.createElement('div');
            menuItem.className = 'menu-item';
            
            const dishes = JSON.parse(menu.dishes);
            const dishesHtml = dishes.map(dish => `<li>${dish}</li>`).join('');
            
            menuItem.innerHTML = `
                <h3>${mealTypes[menu.meal_type]}</h3>
                <ul class="dishes-list">${dishesHtml}</ul>
            `;
            
            menuList.appendChild(menuItem);
        });
    } catch (error) {
        console.error('加载菜谱错误:', error);
        alert('加载菜谱失败');
    }
}

// 加载预约列表
async function loadReservations(date) {
    const token = localStorage.getItem('token');
    if (!token) {
        alert('请先登录');
        return;
    }
    
    try {
        let url = `${API_BASE_URL}/api/reservations`;
        if (date) url += `?date=${date}`;
        
        const response = await fetch(url, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        const reservations = await response.json();
        const reservationsList = document.getElementById('reservationsList');
        reservationsList.innerHTML = '';
        
        if (reservations.length === 0) {
            reservationsList.innerHTML = '<p>暂无预约数据</p>';
            return;
        }
        
        const mealTypes = {
            breakfast: '早餐',
            lunch: '午餐',
            dinner: '晚餐'
        };
        
        reservations.forEach(reservation => {
            const item = document.createElement('div');
            item.className = 'reservation-item';
            item.innerHTML = `
                <p><strong>姓名:</strong> ${reservation.student_name}</p>
                <p><strong>班级:</strong> ${reservation.student_class}</p>
                <p><strong>电话:</strong> ${reservation.student_phone}</p>
                <p><strong>日期:</strong> ${reservation.date}</p>
                <p><strong>餐次:</strong> ${mealTypes[reservation.meal_type]}</p>
            `;
            reservationsList.appendChild(item);
        });
    } catch (error) {
        console.error('加载预约错误:', error);
        alert('加载预约失败');
    }
}

// 加载统计数据
async function loadStats(date) {
    const token = localStorage.getItem('token');
    if (!token) {
        alert('请先登录');
        return;
    }
    
    try {
        let url = `${API_BASE_URL}/api/reservations/stats`;
        if (date) url += `?date=${date}`;
        
        const response = await fetch(url, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        const stats = await response.json();
        const statsList = document.getElementById('statsList');
        statsList.innerHTML = '';
        
        if (stats.length === 0) {
            statsList.innerHTML = '<p>暂无统计数据</p>';
            return;
        }
        
        const mealTypes = {
            breakfast: '早餐',
            lunch: '午餐',
            dinner: '晚餐'
        };
        
        stats.forEach(stat => {
            const item = document.createElement('div');
            item.className = 'stats-item';
            item.innerHTML = `
                <div>
                    <strong>日期:</strong> ${stat.date} - <strong>餐次:</strong> ${mealTypes[stat.meal_type]}
                </div>
                <div><strong>预约人数:</strong> ${stat.count}</div>
            `;
            statsList.appendChild(item);
        });
    } catch (error) {
        console.error('加载统计错误:', error);
        alert('加载统计失败');
    }
}