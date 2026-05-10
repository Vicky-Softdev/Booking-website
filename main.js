
  // ========== STATE ==========
  var appointments = JSON.parse(localStorage.getItem('appointments') || '[]');
  var editingId = null;
  var currentYear = new Date().getFullYear();
  var currentMonth = new Date().getMonth();
  var currentDate = new Date();
  var sidebarOpen = true;

  var MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  var DAYS = ['SUNDAY','MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY'];
  var DATE = ['1',2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,32];
  // ========== SIDEBAR TOGGLE ==========
  function toggleSidebar() {
    sidebarOpen = !sidebarOpen;
    var sb = document.getElementById('sidebar');
    var mc = document.getElementById('mainContent');
    var icon = document.getElementById('toggleIcon');
    if (sidebarOpen) {
      sb.classList.remove('collapsed');
      mc.classList.remove('shifted');
      icon.innerHTML = '&#171;';
    } else {
      sb.classList.add('collapsed');
      mc.classList.add('shifted');
      icon.innerHTML = '&#187;';
    }
  }

  // ========== PAGE SWITCH ==========
  function switchPage(page) {
    document.querySelectorAll('.page').forEach(function(p){ p.classList.remove('active'); });
    document.querySelectorAll('.nav-item').forEach(function(n){ n.classList.remove('active'); });
    document.getElementById('page-' + page).classList.add('active');
    document.getElementById('nav-' + page).classList.add('active');
    if (page === 'calendar') {
      renderCalendar();
    } else {
      renderDashTable(appointments);
    }
    // Update page title tab
    if (page === 'calendar') {
      document.title = 'Calendar';
    } else {
      document.title = 'Practice Dashboard tele';
    }
  }

  // ========== CALENDAR ==========
  function renderCalendar() {
    var label = document.getElementById('calMonthLabel');
    label.textContent = MONTHS[currentMonth] + ' ' + currentYear;

    var header = document.getElementById('calDaysHeader');
    header.innerHTML = '';
    var today = new Date();
    DAYS.forEach(function(d, i) {
      var div = document.createElement('div');
      div.className = 'cal-day-name';
      if (today.getDay() === i) div.classList.add('today-col');
      div.textContent = d;
      header.appendChild(div);
    });

    var grid = document.getElementById('calGrid');
    grid.innerHTML = '';

    var firstDay = new Date(currentYear, currentMonth, 1).getDay();
    var daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    var daysInPrevMonth = new Date(currentYear, currentMonth, 0).getDate();

    var cells = [];

    // Prev month days
    for (var i = firstDay - 1; i >= 0; i--) {
      cells.push({ day: daysInPrevMonth - i, month: currentMonth - 1, year: currentMonth === 0 ? currentYear - 1 : currentYear, other: true });
    }

    // Current month days
    for (var d = 1; d <= daysInMonth; d++) {
      cells.push({ day: d, month: currentMonth, year: currentYear, other: false });
    }

    // Next month days
    var remaining = 42 - cells.length;
    for (var n = 1; n <= remaining; n++) {
      cells.push({ day: n, month: currentMonth + 1, year: currentMonth === 11 ? currentYear + 1 : currentYear, other: true });
    }

    cells.forEach(function(cell) {
      var div = document.createElement('div');
      div.className = 'cal-cell';

      var numEl = document.createElement('div');
      var isToday = cell.day === today.getDate() && cell.month === today.getMonth() && cell.year === today.getFullYear() && !cell.other;

      if (cell.other) {
        numEl.className = 'cal-date-num other-month';
        numEl.textContent = (cell.month === 0 ? 'Jan' : (cell.month === 1 ? 'Feb' : '')) + ' ' + cell.day;
        // show abbreviated month for prev/next days
        var mname = MONTHS[((cell.month % 12) + 12) % 12].substring(0,3);
        numEl.textContent = mname + ' ' + cell.day;
        // simplify: just show day if same display as image
        // image shows "Jan 1", "Feb 1", "Feb 2" etc
      } else {
        if (isToday) {
          numEl.className = 'cal-date-num today-num';
          numEl.innerHTML = cell.day;
        } else {
          numEl.className = 'cal-date-num';
          numEl.textContent = cell.day;
        }
      }

      div.appendChild(numEl);

      // Appointments on this date
      var cellDateStr = formatDate(cell.year, ((cell.month % 12) + 12) % 12, cell.day);
      var cellAppts = appointments.filter(function(a){ return a.date === cellDateStr; });

      cellAppts.forEach(function(a) {
        var chip = document.createElement('div');
        chip.className = 'appt-chip';
        chip.innerHTML =
          '<svg width="10" height="10" fill="none" stroke="white" stroke-width="2" viewBox="0 0 24 24" style="min-width:10px;margin-top:1px"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>' +
          '<div class="chip-info">' +
            '<div class="chip-name">' + escHtml(a.patient) + ' (' + getStatus(a) + ')</div>' +
            '<div class="chip-time">' + formatTime12(a.time) + '</div>' +
            '<div class="chip-actions">' +
              '<button class="chip-btn" title="Edit" onclick="openEditModal(\'' + a.id + '\',event)"><svg width="12" height="12" fill="none" stroke="white" stroke-width="2" viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg></button>' +
              '<button class="chip-btn" title="Delete" onclick="deleteAppointment(\'' + a.id + '\',event)"><svg width="12" height="12" fill="none" stroke="white" stroke-width="2" viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg></button>' +
              '<button class="chip-btn" title="View" onclick="viewAppointment(\'' + a.id + '\',event)"><svg width="12" height="12" fill="none" stroke="white" stroke-width="2" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/></svg></button>' +
            '</div>' +
          '</div>';
        div.appendChild(chip);
      });

      grid.appendChild(div);
    });

    // Update doctor row
    var doctors = [];
    appointments.forEach(function(a){ if(a.doctor && doctors.indexOf(a.doctor) < 0) doctors.push(a.doctor); });
    document.getElementById('calDoctorRow').textContent = doctors.length > 0 ? doctors[0] : 'James Marry';
  }

  function getStatus(a) {
    return a.status || 'Arrived';
  }

  function changeMonth(dir) {
    currentMonth += dir;
    if (currentMonth > 11) { currentMonth = 0; currentYear++; }
    if (currentMonth < 0) { currentMonth = 11; currentYear--; }
    // if(currentDay > 31) {currentDay = 0; currentYear++;}
    // if(currentDay < 0) {currentDay = 31; currentYear--;}
    renderCalendar();
  }
  function changeDate(dir){
    currentDate += dir;
    if(currentDate > 31) {currentDate = 0; currentYear++;}
    if(currentDate< 0) {currentDate = 31; currentYear--;}
  }
  renderCalendar();

  function goToToday() {
    var t = new Date();
    currentYear = t.getFullYear();
    currentMonth = t.getMonth();
    // currentDay = t.getDate();
    renderCalendar();
  }

  // ========== DASHBOARD TABLE ==========
  function renderDashTable(data) {
    var tbody = document.getElementById('dashTableBody');
    tbody.innerHTML = '';
    var totalRows = 8;
    for (var i = 0; i < totalRows; i++) {
      var tr = document.createElement('tr');
      if (i < data.length) {
        var a = data[i];
        tr.innerHTML =
          '<td><span class="link-blue" onclick="viewAppointment(\'' + a.id + '\',event)">' + escHtml(a.patient) + '</span></td>' +
          '<td><span class="link-blue" onclick="viewAppointment(\'' + a.id + '\',event)">' + escHtml(a.doctor) + '</span></td>' +
          '<td>' + escHtml(a.hospital) + '</td>' +
          '<td>' + escHtml(a.specialty) + '</td>' +
          '<td>' + formatDisplayDate(a.date) + '</td>' +
          '<td><span class="link-time">' + formatTime12(a.time) + ' - ' + formatTime12End(a.time) + '</span></td>' +
          '<td>' +
            '<div class="action-btns">' +
              '<button class="btn-edit-row" title="Edit" onclick="openEditModal(\'' + a.id + '\',event)">' +
                '<svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>' +
              '</button>' +
              '<button class="btn-del-row" title="Delete" onclick="deleteAppointment(\'' + a.id + '\',event)">' +
                '<svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>' +
              '</button>' +
            '</div>' +
          '</td>';
      } else {
        tr.className = 'empty-row';
        tr.innerHTML = '<td colspan="7"></td>';
      }
      tbody.appendChild(tr);
    }
  }

  function applyFilters() {
    var pat = document.getElementById('searchPatient').value.toLowerCase().trim();
    var doc = document.getElementById('searchDoctor').value.toLowerCase().trim();
    var from = document.getElementById('filterDateFrom').value;
    var to = document.getElementById('filterDateTo').value;

    var filtered = appointments.filter(function(a) {
      var matchPat = !pat || a.patient.toLowerCase().indexOf(pat) >= 0;
      var matchDoc = !doc || a.doctor.toLowerCase().indexOf(doc) >= 0;
      var matchFrom = !from || a.date >= from;
      var matchTo = !to || a.date <= to;
      return matchPat && matchDoc && matchFrom && matchTo;
    });

    renderDashTable(filtered);
  }

  // ========== MODAL ==========
  function openModal() {
    editingId = null;
    clearForm();
    document.querySelector('.modal-title').textContent = 'Schedule Appointment';
    document.getElementById('modalOverlay').classList.add('open');
  }

  function closeModal() {
    document.getElementById('modalOverlay').classList.remove('open');
    editingId = null;
    clearForm();
  }

  function clearForm() {
    document.getElementById('fPatient').value = '';
    document.getElementById('fDoctor').value = '';
    document.getElementById('fHospital').value = '';
    document.getElementById('fSpecialty').value = '';
    document.getElementById('fDate').value = '';
    document.getElementById('fTime').value = '';
    document.getElementById('fReason').value = '';
    clearErrors();
  }

  function clearErrors() {
    var fields = ['patient','doctor','hospital','specialty','date','time'];
    fields.forEach(function(f){
      var err = document.getElementById('err-' + f);
      var wrap = document.getElementById('wrap-' + f);
      if (err) err.textContent = '';
      if (wrap) wrap.classList.remove('error');
    });
  }

  function validateForm() {
    clearErrors();
    var ok = true;
    var checks = [
      { id: 'fPatient', key: 'patient', msg: 'Patient name is required' },
      { id: 'fDoctor', key: 'doctor', msg: 'Doctor name is required' },
      { id: 'fHospital', key: 'hospital', msg: 'Please select a hospital' },
      { id: 'fSpecialty', key: 'specialty', msg: 'Please select a specialty' },
      { id: 'fDate', key: 'date', msg: 'Date is required' },
      { id: 'fTime', key: 'time', msg: 'Time is required' },
    ];
    checks.forEach(function(c){
      var val = document.getElementById(c.id).value.trim();
      if (!val) {
        document.getElementById('err-' + c.key).textContent = c.msg;
        document.getElementById('wrap-' + c.key).classList.add('error');
        ok = false;
      }
    });
    return ok;
  }

  function saveAppointment() {
    if (!validateForm()) return;

    var data = {
      patient: document.getElementById('fPatient').value.trim(),
      doctor: document.getElementById('fDoctor').value.trim(),
      hospital: document.getElementById('fHospital').value,
      specialty: document.getElementById('fSpecialty').value,
      date: document.getElementById('fDate').value,
      time: document.getElementById('fTime').value,
      reason: document.getElementById('fReason').value.trim(),
      status: 'Arrived'
    };

    if (editingId) {
      // Edit existing
      for (var i = 0; i < appointments.length; i++) {
        if (appointments[i].id === editingId) {
          data.id = editingId;
          appointments[i] = data;
          break;
        }
      }
    } else {
      // New
      data.id = 'a' + Date.now();
      appointments.push(data);
    }

    saveToStorage();
    closeModal();
    renderCalendar();
    renderDashTable(appointments);
  }

  function saveToStorage() {
    localStorage.setItem('appointments', JSON.stringify(appointments));
  }

  // ========== EDIT ==========
  function openEditModal(id, event) {
    if (event) event.stopPropagation();
    var appt = appointments.find(function(a){ return a.id === id; });
    if (!appt) return;
    editingId = id;
    document.querySelector('.modal-title').textContent = 'Edit Appointment';
    document.getElementById('fPatient').value = appt.patient;
    document.getElementById('fDoctor').value = appt.doctor;
    document.getElementById('fHospital').value = appt.hospital;
    document.getElementById('fSpecialty').value = appt.specialty;
    document.getElementById('fDate').value = appt.date;
    document.getElementById('fTime').value = appt.time;
    document.getElementById('fReason').value = appt.reason || '';
    clearErrors();
    document.getElementById('modalOverlay').classList.add('open');
  }

  // ========== DELETE ==========
  function deleteAppointment(id, event) {
    if (event) event.stopPropagation();
    if (!confirm('Delete this appointment?')) return;
    appointments = appointments.filter(function(a){ return a.id !== id; });
    saveToStorage();
    renderCalendar();
    renderDashTable(appointments);
  }

  // ========== VIEW ==========
  function viewAppointment(id, event) {
    if (event) event.stopPropagation();
    var a = appointments.find(function(x){ return x.id === id; });
    if (!a) return;
    var body = document.getElementById('viewModalBody');
    body.innerHTML =
      detailRow('Patient', a.patient) +
      detailRow('Doctor', a.doctor) +
      detailRow('Hospital', a.hospital) +
      detailRow('Specialty', a.specialty) +
      detailRow('Date', formatDisplayDate(a.date)) +
      detailRow('Time', formatTime12(a.time)) +
      detailRow('Reason', a.reason || '—') +
      detailRow('Status', a.status || 'Arrived');
    document.getElementById('viewModalOverlay').classList.add('open');
  }

  function detailRow(label, val) {
    return '<div class="detail-row"><span class="detail-label">' + escHtml(label) + '</span><span class="detail-val">' + escHtml(val) + '</span></div>';
  }

  function closeViewModal() {
    document.getElementById('viewModalOverlay').classList.remove('open');
  }

  // Close modals on backdrop click
  document.getElementById('modalOverlay').addEventListener('click', function(e){
    if (e.target === this) closeModal();
  });
  document.getElementById('viewModalOverlay').addEventListener('click', function(e){
    if (e.target === this) closeViewModal();
  });

  // ========== HELPERS ==========
  function formatDate(year, month, day) {
    var m = String(month + 1).padStart(2,'0');
    var d = String(day).padStart(2,'0');
    return year + '-' + m + '-' + d;
  }

  function formatDisplayDate(dateStr) {
    if (!dateStr) return '';
    var parts = dateStr.split('-');
    if (parts.length !== 3) return dateStr;
    return parts[2] + '/' + parts[1] + '/' + parts[0];
  }

  function formatTime12(timeStr) {
    if (!timeStr) return '';
    var parts = timeStr.split(':');
    var h = parseInt(parts[0], 10);
    var m = parts[1] || '00';
    var ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return h + ':' + m + ' ' + ampm;
  }

  function formatTime12End(timeStr) {
    if (!timeStr) return '';
    var parts = timeStr.split(':');
    var h = parseInt(parts[0], 10);
    var m = parseInt(parts[1] || '0', 10);
    m += 15;
    if (m >= 60) { m -= 60; h++; }
    if (h > 23) h = 0;
    var ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return h + ':' + String(m).padStart(2,'0') + ' ' + ampm;
  }

  function escHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g,'&amp;')
      .replace(/</g,'&lt;')
      .replace(/>/g,'&gt;')
      .replace(/"/g,'&quot;');
  }

  // ========== INIT ==========
  renderCalendar();
  renderDashTable(appointments);
