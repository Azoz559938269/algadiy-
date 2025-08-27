document.addEventListener('DOMContentLoaded', () => {
  
  const app = document.getElementById('app');
  
  // إعادة تعيين البيانات بالكامل عند التحميل
  let users = [];
  localStorage.clear();
  
  let currentUser = null;
  
  // ----------------- الواجهات -----------------
  function renderLogin() {
    app.innerHTML = `
    <section>
      <h2>تسجيل الدخول</h2>
      <input id="email-login" placeholder="البريد الإلكتروني">
      <input id="password-login" type="password" placeholder="كلمة المرور">
      <div class="actions">
        <button id="login-btn">تسجيل الدخول</button>
        <button id="go-register">إنشاء حساب جديد</button>
      </div>
      <p style="text-align:center;cursor:pointer;color:#ffd700;" id="forgot-pass">هل نسيت كلمة المرور؟</p>
    </section>
  `;
    document.getElementById('login-btn').addEventListener('click', login);
    document.getElementById('go-register').addEventListener('click', renderRegister);
    document.getElementById('forgot-pass').addEventListener('click', renderForgotPassword);
  }
  
  function renderRegister() {
    app.innerHTML = `
    <section>
      <h2>إنشاء حساب جديد</h2>
      <input id="name-register" placeholder="الاسم الكامل">
      <input id="email-register" placeholder="البريد الإلكتروني">
      <input id="password-register" type="password" placeholder="كلمة المرور">
      <div class="actions">
        <button id="register-btn">إنشاء الحساب</button>
        <button id="go-login">العودة لتسجيل الدخول</button>
      </div>
    </section>
  `;
    document.getElementById('register-btn').addEventListener('click', register);
    document.getElementById('go-login').addEventListener('click', renderLogin);
  }
  
  function renderForgotPassword() {
    app.innerHTML = `
    <section>
      <h2>إعادة تعيين كلمة المرور</h2>
      <input id="email-forgot" placeholder="أدخل بريدك الإلكتروني المسجل">
      <div class="actions">
        <button id="reset-pass-btn">إعادة تعيين</button>
        <button id="go-login">العودة لتسجيل الدخول</button>
      </div>
    </section>
  `;
    
    document.getElementById('reset-pass-btn').addEventListener('click', () => {
      const email = document.getElementById('email-forgot').value.trim();
      const user = users.find(u => u.email === email);
      if (!user) { alert("البريد غير موجود."); return; }
      const newPass = Math.random().toString(36).slice(-8);
      user.password = newPass;
      alert(`تم إنشاء كلمة مرور جديدة:\n${newPass}`);
      renderLogin();
    });
    
    document.getElementById('go-login').addEventListener('click', renderLogin);
  }
  
  function renderEmployeeDashboard(user) {
    app.innerHTML = `
    <section>
      <h2>مرحبًا ${user.fullName}</h2>
      <p>شريط تقدم نهاية الشهر:</p>
      <div id="month-progress-container"><div id="month-progress">0%</div></div>
      <div class="actions">
        <button id="scan-qr">مسح QR لتسجيل حضور</button>
        <button id="logout-employee">تسجيل خروج</button>
      </div>
      <div id="qr-scanner" class="hidden"></div>
      <h3>سجل الحضور:</h3>
      <div id="attendance-log"></div>
    </section>
  `;
    initEmployeeEvents();
  }
  
  function renderAdminDashboard(user) {
    app.innerHTML = `
    <section>
      <h2>لوحة المشرف</h2>
      <p>مرحبًا ${user.fullName}</p>
      <div class="admin-card">
        <h3>تغيير تاريخ بداية الشهر للموظف</h3>
        <select id="emp-date-name"><option value="">اختر الموظف</option></select>
        <input type="date" id="emp-start-date">
        <button id="update-start-date">تحديث تاريخ البداية</button>
      </div>
      <div class="admin-card">
        <h3>إضافة مهمة لموظف</h3>
        <select id="task-user-name"><option value="">اختر الموظف</option></select>
        <input type="text" id="task-text" placeholder="المهمة">
        <button id="add-task">إضافة المهمة</button>
      </div>
      <h3>الموظفين:</h3>
      <table id="employee-table">
        <thead>
          <tr>
            <th>الاسم</th><th>البريد</th><th>الدور</th><th>عدد المهام</th><th>سجل الحضور</th><th>أيام الحضور</th><th>أيام متبقية</th>
          </tr>
        </thead>
        <tbody></tbody>
      </table>
      <button id="logout-admin">تسجيل خروج</button>
    </section>
  `;
    initAdminEvents();
  }
  
  // ----------------- التسجيل -----------------
  function register() {
    const fullName = document.getElementById('name-register').value.trim();
    const email = document.getElementById('email-register').value.trim();
    const password = document.getElementById('password-register').value.trim();
    if (!fullName || !email || !password) { alert("املأ كل الحقول"); return; }
    if (users.find(u => u.email === email)) { alert("هذا البريد مسجل مسبقًا"); return; }
    let role = users.length === 0 ? "admin" : "employee";
    if (role === "admin") alert("تم تحديد هذا الحساب كمشرف!");
    users.push({ fullName, email, password, role, tasks: [], attendance: [], startDate: new Date().toISOString() });
    alert("تم إنشاء الحساب! الآن يمكنك تسجيل الدخول.");
    renderLogin();
  }
  
  // ----------------- تسجيل الدخول -----------------
  function login() {
    const email = document.getElementById('email-login').value.trim();
    const password = document.getElementById('password-login').value.trim();
    const user = users.find(u => u.email === email && u.password === password);
    if (!user) { alert("بيانات الدخول غير صحيحة"); return; }
    currentUser = user;
    if (user.role === 'admin') renderAdminDashboard(user);
    else renderEmployeeDashboard(user);
  }
  
  // ----------------- أحداث الموظف -----------------
  function initEmployeeEvents() {
    loadAttendance();
    updateMonthProgress();
    document.getElementById('logout-employee').addEventListener('click', renderLogin);
    document.getElementById('scan-qr').addEventListener('click', () => startQR());
  }
  
  function loadAttendance() {
    const log = document.getElementById('attendance-log');
    log.innerHTML = '';
    currentUser.attendance.forEach(a => {
      const div = document.createElement('div');
      div.className = 'attendance-entry';
      div.innerHTML = `<span>${a.type}</span> - <span>${new Date(a.time).toLocaleString()}</span>`;
      log.appendChild(div);
    });
  }
  
  function startQR() {
    const scannerDiv = document.getElementById('qr-scanner');
    scannerDiv.classList.remove('hidden');
    
    const html5QrCode = new Html5Qrcode("qr-scanner");
    
    html5QrCode.start({ facingMode: "environment" }, { fps: 10, qrbox: 250 },
      qrMessage => {
        alert("تم المسح: " + qrMessage);
        const action = confirm("هل تريد تسجيل دخول؟ اضغط 'موافق' للدخول، و'إلغاء' للخروج") ? "دخول" : "خروج";
        logAttendance(action);
        html5QrCode.stop();
        scannerDiv.classList.add('hidden');
      },
      errorMessage => {}
    ).catch(err => console.log(err));
  }
  
  function logAttendance(type) {
    currentUser.attendance.push({ type, time: new Date().toISOString() });
    loadAttendance();
    updateMonthProgress();
  }
  
  function updateMonthProgress() {
    const today = new Date();
    const start = new Date(currentUser.startDate);
    const end = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    const totalDays = (end - start) / (1000 * 60 * 60 * 24);
    const passed = (today - start) / (1000 * 60 * 60 * 24);
    const perc = Math.min(100, Math.ceil((passed / totalDays) * 100));
    const bar = document.getElementById('month-progress');
    if (bar) { bar.style.width = perc + '%';
      bar.textContent = perc + '%'; }
  }
  
  // ----------------- أحداث المشرف -----------------
  function initAdminEvents() {
    document.getElementById('logout-admin').addEventListener('click', renderLogin);
    updateEmployeeDropdowns();
    loadEmployeeTable();
    document.getElementById('add-task').addEventListener('click', addTask);
    document.getElementById('update-start-date').addEventListener('click', updateStartDate);
  }
  
  function updateEmployeeDropdowns() {
    const nameSelects = [document.getElementById('task-user-name'), document.getElementById('emp-date-name')];
    nameSelects.forEach(select => {
      select.innerHTML = '<option value="">اختر الموظف</option>';
      users.filter(u => u.role === 'employee').forEach(u => {
        const opt = document.createElement('option');
        opt.value = u.fullName;
        opt.textContent = u.fullName;
        select.appendChild(opt);
      });
    });
  }
  
  function addTask() {
    const name = document.getElementById('task-user-name').value;
    const text = document.getElementById('task-text').value.trim();
    const user = users.find(u => u.fullName === name);
    if (!user || !text) { alert("تحقق من البيانات"); return; }
    user.tasks.push(text);
    alert("تمت إضافة المهمة!");
    loadEmployeeTable();
  }
  
  function updateStartDate() {
    const name = document.getElementById('emp-date-name').value;
    const date = document.getElementById('emp-start-date').value;
    const user = users.find(u => u.fullName === name);
    if (!user || !date) { alert("تحقق من البيانات"); return; }
    user.startDate = new Date(date).toISOString();
    alert("تم تحديث تاريخ البداية!");
    loadEmployeeTable();
  }
  
  function loadEmployeeTable() {
    const tbody = document.querySelector('#employee-table tbody');
    tbody.innerHTML = '';
    users.forEach(u => {
      const attendedDays = u.attendance.filter(a => a.type === 'دخول').length;
      const today = new Date();
      const start = new Date(u.startDate);
      const end = new Date(today.getFullYear(), today.getMonth() + 1, 0);
      const remainingDays = Math.ceil((end - today) / (1000 * 60 * 60 * 24));
      const tr = document.createElement('tr');
      tr.innerHTML = `
      <td>${u.fullName}</td>
      <td>${u.email}</td>
      <td>${u.role}</td>
      <td>${u.tasks.length}</td>
      <td>${u.attendance.map(a=>a.type+'-'+new Date(a.time).toLocaleString()).join('<br>')}</td>
      <td>${attendedDays}</td>
      <td>${remainingDays}</td>
    `;
      tbody.appendChild(tr);
    });
  }
  
  // ----------------- بدء الموقع -----------------
  renderLogin();
  
});ج