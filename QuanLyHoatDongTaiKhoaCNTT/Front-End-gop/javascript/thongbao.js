let currentNotificationList = [];
let allNotifications = [];
let currentPage = 1;

document.addEventListener("DOMContentLoaded", async () => {
  const maNguoiDung = getUserIdFromToken();
  if (!maNguoiDung) {
    alert("Không thể lấy mã người dùng từ token");
    return;
  }
  await loadLoaiThongBaoOptions();
  await fetchNotifications(maNguoiDung);
});

async function fetchNotifications(maNguoiDung) {
  try {
    const response = await fetch(`https://localhost:7085/api/ThongBao/danhsach/${maNguoiDung}`);
    if (!response.ok) throw new Error("Không thể lấy dữ liệu");

    const data = await response.json();
    // Truy cập mảng thực tế bên trong $values
    const notifications = data.$values || [];

    currentNotificationList = notifications;
    allNotifications = notifications;
    renderNotifications(currentNotificationList, currentPage);
  } catch (error) {
    console.error("Lỗi khi lấy dữ liệu:", error);
    document.getElementById("notificationList").innerHTML = `<div class="text-danger">Lỗi khi tải thông báo.</div>`;
  }
}

function renderNotifications(notifications, page = 1, perPage = 4) {
  currentPage = page;
  const list = document.getElementById("notificationList");
  const pagination = document.querySelector("#pagination .pagination");

  list.innerHTML = "";
  pagination.innerHTML = "";

  if (!notifications || notifications.length === 0) {
    list.innerHTML = "<div class='text-muted'>Không có thông báo nào.</div>";
    return;
  }

  const totalPages = Math.ceil(notifications.length / perPage);
  const start = (page - 1) * perPage;
  const end = start + perPage;
  const pageItems = notifications.slice(start, end);

  pageItems.forEach(tb => {
    const item = document.createElement("div");
    item.className = "list-group-item list-group-item-action mb-4 p-3 border rounded shadow-sm";
    item.style.cursor = "pointer";
    item.addEventListener("click", () => {
      openThongBaoModal(tb);
    });
    let taiLieuHtml = tb.taiLieu
      ? `<br><small>📎 <a href="https://localhost:7085${tb.taiLieu}" target="_blank">Tài liệu đính kèm</a></small>`
      : "";


    item.innerHTML = `
      <h5 class="mb-2">${tb.tieuDe}</h5>
  
      <small>
        📅 Ngày gửi: ${formatDate(tb.ngayGui)} |
        👤 Người gửi: ${tb.tenNguoiGui} |
        📂 Loại: ${tb.tenLoaiThongBao}
      </small>
      ${taiLieuHtml}
      <br>
      <small class="${tb.trangThaiXem ? 'text-success' : 'text-danger'} fw-bold">
        Trạng thái: ${tb.trangThaiXem ? 'Đã xem' : 'Chưa xem'}
      </small>
    `;

    list.appendChild(item);
  });

  // Tạo các nút phân trang
  for (let i = 1; i <= totalPages; i++) {
    const li = document.createElement("li");
    li.className = `page-item ${i === page ? "active" : ""}`;

    const btn = document.createElement("button");
    btn.className = "page-link";
    btn.innerText = i;
    btn.onclick = () => {
      page = i;  
      renderNotifications(notifications, page, perPage); 
    };
    li.appendChild(btn);
    pagination.appendChild(li);
  }
}

async function openThongBaoModal(thongBao) {
  const token = localStorage.getItem("token");
  const maNguoiDung = getUserIdFromToken(); // Lấy mã người dùng từ token

  if (!maNguoiDung) {
    alert("Không thể lấy mã người dùng từ token");
    return;
  }

  // Gọi API để cập nhật trạng thái đã xem
  try {
    const response = await fetch(`https://localhost:7085/api/ThongBao/capnhattrangthai/${thongBao.maThongBao}`, {
      method: "PUT",
      headers: {
        "Authorization": `Bearer ${token}`, // Thêm JWT vào header
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        MaNguoiDung: maNguoiDung // Thêm mã người dùng vào body
      })
    });

    if (!response.ok) {
      throw new Error("Không thể cập nhật trạng thái đã xem.");
    }

    thongBao.trangThaiXem = true; // Cập nhật trạng thái local
  } catch (error) {
    console.error("Không thể cập nhật trạng thái đã xem:", error);
  }

  // Hiển thị chi tiết trong modal
  const baseUrl = "https://localhost:7085";
  const content = `
    <h5>${thongBao.tieuDe}</h5>
    <p>${thongBao.noiDung}</p>
    ${thongBao.taiLieu ? `<p>📎 <a href="${baseUrl + thongBao.taiLieu}" target="_blank">Tài liệu đính kèm</a></p>` : ""}
    <hr>
    <p><strong>Ngày gửi:</strong> ${formatDate(thongBao.ngayGui)}</p>
    <p><strong>Người gửi:</strong> ${thongBao.tenNguoiGui}</p>
  `;

  document.getElementById("thongBaoModalContent").innerHTML = content;

  // Hiển thị modal
  const modal = new bootstrap.Modal(document.getElementById("thongBaoModal"));
  modal.show();

  // (Tùy chọn) render lại danh sách để cập nhật trạng thái đã xem
   renderNotifications(currentNotificationList, currentPage);
}


function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString("vi-VN");
}

function filterNotifications() {
  const keyword = document.getElementById("searchTitle").value.toLowerCase().trim();
  const loai = document.getElementById("filterLoai").value;

  console.log('Từ khóa tìm kiếm:', keyword);
  console.log('Loại thông báo đã chọn:', loai);

  // Lọc thông báo theo từ khóa và loại
  const filtered = allNotifications.filter(tb => {
    const matchKeyword = keyword === "" || tb.tieuDe.toLowerCase().includes(keyword);
    let matchLoai = true;
    if (loai === "chuaXem") {
      matchLoai = tb.trangThaiXem === false;
    } else if (loai !== "") {
      matchLoai = tb.tenLoaiThongBao === loai;
    }
    return matchKeyword && matchLoai;
  });

  console.log('Danh sách thông báo sau khi lọc:', filtered);

  // Render lại các thông báo đã lọc
  renderNotifications(filtered, currentPage);
  currentNotificationList = filtered;
}


  async function loadLoaiThongBaoOptions() {
    try {
      const response = await fetch("https://localhost:7085/api/ThongBao/danhsachloaithongbao");
      if (!response.ok) throw new Error("Không thể lấy danh sách loại thông báo");
  
      const data = await response.json();
      const loaiThongBaoList = data.$values || [];
      const select = document.getElementById("filterLoai");
      select.innerHTML = "";
  
      // Mặc định: tất cả loại
      const defaultOption = document.createElement("option");
      defaultOption.value = "";
      defaultOption.textContent = "Tất cả loại";
      select.appendChild(defaultOption);
  
      // Thêm lựa chọn: Thông báo chưa xem
      const chuaXemOption = document.createElement("option");
      chuaXemOption.value = "chuaXem";
      chuaXemOption.textContent = "Thông báo chưa xem";
      select.appendChild(chuaXemOption);
  
      // Render các loại từ API
      loaiThongBaoList.forEach(loai => {
        const option = document.createElement("option");
        option.value = loai.tenLoaiThongBao; // hoặc loai.maLoai nếu bạn lọc theo mã
        option.textContent = loai.tenLoaiThongBao;
        select.appendChild(option);
      });
  
    } catch (error) {
      console.error("Lỗi khi tải loại thông báo:", error);
    }
  }

function parseJwt(token) {
  try {
    const base64Payload = token.split('.')[1];
    const payload = atob(base64Payload);
    return JSON.parse(payload);
  } catch (e) {
    return null;
  }
}


document.addEventListener("DOMContentLoaded", function () {
  const token = localStorage.getItem("token");
  const sidebar = document.getElementById("sidebar");

  if (!token || !sidebar) return;

  const payload = parseJwt(token);
  const roleClaim = "http://schemas.microsoft.com/ws/2008/06/identity/claims/role";

  if (payload && payload[roleClaim] === "VT001") {
    sidebar.innerHTML = `
      <ul>
        <li><a href="#" id="trangChuLink">🏠 Trang chủ</a></li>
        <li><a href="/thongbao.html">🔔 Thông báo</a></li>
        <li><a href="/lichcongtac.html">📅 Lịch công tác</a></li>
        <li>
          <a href="#" id="hopThuLink" style="position: relative;">
            📬 Hộp thư
            <span id="unreadBadge" style="position: absolute; top: -8px; right: -12px; background: red; color: white; border-radius: 50%; padding: 2px 6px; font-size: 12px; display: none;">0</span>
          </a>
        </li>      
        <li class="has-submenu">
          <a href="#">🗂️ Quản lý công việc</a>
          <ul class="submenu">
            <li><a href="#" id="duyetDeXuat">Duyệt đề xuất</a></li>
            <li><a href="#" id="quanLyCongViec">Quản lý công việc</a></li>
            <li><a href="#" id="phanCongCongViec">Phân công công việc</a></li>
          </ul>
        </li>
        <li class="has-submenu">
          <a href="#">Quản Lý</a>
          <ul class="submenu">
            <li><a href="/quanlynguoidung.html">👤 Quản Lý Người Dùng</a></li>
            <li><a href="/quanlythongbao.html">🔔🔔 Quản Lý Thông Báo</a></li>
            <li><a href="/quanlylichcongtac.html">📆 Quản lý lịch công tác</a></li>
            <li><a href="/quanlydanhmuc.html">📂 Quản Lý danh mục</a></li>
          </ul>
        </li>
      </ul>
    `;
  }
});

document.addEventListener("DOMContentLoaded", function () {
  const sidebar = document.getElementById("sidebar");

  // Gán sự kiện click cho sidebar (cha)
  sidebar.addEventListener("click", function (e) {
    const menuItem = e.target.closest(".has-submenu");

    // Nếu không click vào .has-submenu thì bỏ qua
    if (!menuItem) return;

    // Đảm bảo không xử lý khi click vào submenu con
    if (e.target.closest(".submenu") && e.target.tagName === "A") return;

    const submenu = menuItem.querySelector(".submenu");

    if (submenu) {
      // Toggle active class
      menuItem.classList.toggle("active");

      // Toggle submenu hiển thị
      submenu.style.display = submenu.style.display === "block" ? "none" : "block";
    }
  });
});







document.getElementById('avatar').addEventListener('click', () => {
    const dropdown = document.getElementById('avatarDropdown');
    dropdown.style.display = dropdown.style.display === 'block' ? 'none' : 'block';
  });
  
  document.getElementById('logout').addEventListener('click', () => {
    document.getElementById('logoutModal').style.display = 'block';
  });
  
  document.getElementById('closeModal').addEventListener('click', () => {
    document.getElementById('logoutModal').style.display = 'none';
  });
  
  document.getElementById('cancelLogout').addEventListener('click', () => {
    document.getElementById('logoutModal').style.display = 'none';
  });
  
  document.getElementById('confirmLogout').addEventListener('click', () => {
    localStorage.removeItem('token');
    window.location.replace('/dangnhap.html');
  });
  
  document.getElementById('hamburger').addEventListener('click', () => {
    document.getElementById('hamburger').classList.toggle('active');
    document.getElementById('sidebar').classList.toggle('show');
  });
  
  window.onload = function () {
    const token = localStorage.getItem('token');
    if (!token) {
      if (confirm('Bạn cần đăng nhập lại. Chuyển đến trang đăng nhập?')) {
        window.location.href = '/dangnhap.html';
      } else {
        window.history.back();
      }
    }
  };

  //--------------------------------------------------------------------------------
  //hiện thông tin người dùng
  
// Hàm giải mã JWT và lấy mã người dùng
function getUserIdFromToken() {
  const token = localStorage.getItem('token'); // Đảm bảo bạn lưu token với key này khi đăng nhập
  
  if (!token) {
    console.error('Token không tồn tại');
    return null;
  }

  try {
    // Giải mã token bằng jwt-decode
    const decodedToken = jwt_decode(token);

    // Lấy mã người dùng từ claim nameidentifier
    return decodedToken["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"];
  } catch (error) {
    console.error('Lỗi khi giải mã token:', error);
    return null;
  }
}


// Thêm nút chỉnh sửa
document.getElementById('editButton').addEventListener('click', async function () {
  const editableFields = document.querySelectorAll('#userInfo span');
  editableFields.forEach(field => {
    // Nếu là các trường thông thường => cho phép contentEditable
    if (!['maDonVi', 'maBoMon', 'maVaiTro'].includes(field.id)) {
      field.contentEditable = true;
      field.style.backgroundColor = '#f5f5f5';
    }
  });

  await Promise.all([
    showSelectFor('maDonVi', 'https://localhost:7085/api/DonViToChuc', 'maDonVi', 'tenDonVi'),
    showSelectFor('maBoMon', 'https://localhost:7085/api/BoMon', 'maBoMon', 'tenBoMon'),
    showSelectFor('maVaiTro', 'https://localhost:7085/api/VaiTro', 'maVaiTro', 'tenVaiTro')
  ]);

  document.getElementById('editButton').style.display = 'none';
  document.getElementById('updateButton').style.display = 'inline-block';
});

// Hàm render <select> thay cho <span>
async function showSelectFor(fieldId, apiUrl, valueField, labelField) {
  const spanElement = document.getElementById(fieldId);
  const currentValue = spanElement.getAttribute('data-value');

  const response = await fetch(apiUrl);
  let data = await response.json();

  // Di chuyển phần tử hiện tại lên đầu danh sách
  data.sort((a, b) => (a[valueField] === currentValue ? -1 : b[valueField] === currentValue ? 1 : 0));

  const select = document.createElement('select');
  select.id = `${fieldId}Select`;

  data.forEach(item => {
    const option = document.createElement('option');
    option.value = item[valueField];
    option.text = item[labelField];
    if (item[valueField] === currentValue) {
      option.selected = true;
    }
    select.appendChild(option);
    
  });

  spanElement.replaceWith(select);
}


document.getElementById('updateButton').addEventListener('click', async function () {
  const maNguoiDung = getUserIdFromToken();

  if (!maNguoiDung) {
    alert('Không thể lấy mã người dùng từ token');
    return;
  }

  // Lấy <select> nếu tồn tại
  const boMonSelect = document.getElementById('maBoMonSelect');
  const donViSelect = document.getElementById('maDonViSelect');
  const vaiTroSelect = document.getElementById('maVaiTroSelect');

  const updatedUserInfo = {
    hoTen: document.getElementById('hoTen').innerText,
    gioiTinh: document.getElementById('gioiTinh').innerText,
    soDienThoai: document.getElementById('soDienThoai').innerText,
    email: document.getElementById('email').innerText,
    ngaySinh: document.getElementById('ngaySinh').innerText,
    cccd: document.getElementById('cccd').innerText,
    maDonVi: donViSelect ? donViSelect.value : document.getElementById('maDonVi').innerText,
    maBoMon: boMonSelect ? boMonSelect.value : document.getElementById('maBoMon').innerText,
    maVaiTro: vaiTroSelect ? vaiTroSelect.value : document.getElementById('maVaiTro').innerText,
    trangThaiTaiKhoan: document.getElementById('trangThaiTaiKhoan').innerText
  };

  try {
    const response = await fetch(`https://localhost:7085/api/TaiKhoan/${maNguoiDung}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: JSON.stringify(updatedUserInfo)
    });

    if (response.ok) {
      const result = await response.json();
      alert(result.message);

      // Hiện nút chỉnh sửa, ẩn nút cập nhật
      document.getElementById('editButton').style.display = 'inline-block';
      document.getElementById('updateButton').style.display = 'none';

      // Tắt contenteditable
      const editableFields = document.querySelectorAll('#userInfo [contenteditable="true"]');
      editableFields.forEach(field => {
        field.contentEditable = false;
        field.style.backgroundColor = '';
      });

      // Đổi <select> về lại <span>
      restoreSelectToSpan('maDonVi', 'maDonViSelect');
      restoreSelectToSpan('maBoMon', 'maBoMonSelect');
      restoreSelectToSpan('maVaiTro', 'maVaiTroSelect');

      // Gán lại tên từ option đã chọn
      if (boMonSelect) {
        document.getElementById('maBoMon').innerText = boMonSelect.options[boMonSelect.selectedIndex].text;
      }
      if (donViSelect) {
        document.getElementById('maDonVi').innerText = donViSelect.options[donViSelect.selectedIndex].text;
      }
      if (vaiTroSelect) {
        document.getElementById('maVaiTro').innerText = vaiTroSelect.options[vaiTroSelect.selectedIndex].text;
      }

    } else {
      const errorRes = await response.json();
      alert(errorRes.message || 'Cập nhật không thành công');
    }
  } catch (error) {
    console.error('Lỗi khi gọi API:', error);
    alert('Đã xảy ra lỗi, vui lòng thử lại.');
  }
});


// Hàm khôi phục lại span sau khi cập nhật
function restoreSelectToSpan(fieldId, selectId) {
  const selectEl = document.getElementById(selectId);
  if (!selectEl) return;

  const span = document.createElement('span');
  span.id = fieldId;
  span.innerText = selectEl.value;

  selectEl.replaceWith(span);
}

async function loadOptions() {
  try {
    const [boMonRes, donViRes, vaiTroRes] = await Promise.all([
      fetch('https://localhost:7085/api/BoMon'),
      fetch('https://localhost:7085/api/DonViToChuc'),
      fetch('https://localhost:7085/api/VaiTro')
    ]);

    const [boMonList, donViList, vaiTroList] = await Promise.all([
      boMonRes.json(),
      donViRes.json(),
      vaiTroRes.json()
    ]);

    const selectBoMon = document.getElementById('selectBoMon');
    const selectDonVi = document.getElementById('selectDonVi');
    const selectVaiTro = document.getElementById('selectVaiTro');

    // Bộ môn
    selectBoMon.innerHTML = '';
    boMonList.forEach(item => {
      const option = document.createElement('option');
      option.value = item.maBoMon;
      option.text = item.tenBoMon;
      selectBoMon.appendChild(option);
    });

    // Đơn vị
    selectDonVi.innerHTML = '';
    donViList.forEach(item => {
      const option = document.createElement('option');
      option.value = item.maDonVi;
      option.text = item.tenDonVi;
      selectDonVi.appendChild(option);
    });

    // Vai trò
    selectVaiTro.innerHTML = '';
    vaiTroList.forEach(item => {
      const option = document.createElement('option');
      option.value = item.maVaiTro;
      option.text = item.tenVaiTro;
      selectVaiTro.appendChild(option);
    });

    // Đặt giá trị ban đầu khớp với dữ liệu cũ
    selectBoMon.value = document.getElementById('maBoMon').innerText;
    selectDonVi.value = document.getElementById('maDonVi').innerText;
    selectVaiTro.value = document.getElementById('maVaiTro').innerText;

    // Ẩn span và hiển thị select
    document.getElementById('maBoMon').style.display = 'none';
    document.getElementById('maDonVi').style.display = 'none';
    document.getElementById('maVaiTro').style.display = 'none';
    selectBoMon.style.display = 'inline-block';
    selectDonVi.style.display = 'inline-block';
    selectVaiTro.style.display = 'inline-block';

  } catch (error) {
    console.error('Lỗi tải danh sách:', error);
    alert('Không thể tải danh sách bộ môn, đơn vị hoặc vai trò');
  }
}



// Sử dụng mã người dùng để gọi API
async function getUserInfo() {
  showUserInfo();
  const maNguoiDung = getUserIdFromToken();

  if (!maNguoiDung) {
    alert('Không thể lấy mã người dùng từ token');
    return;
  }

  try {
    const response = await fetch(`https://localhost:7085/api/TaiKhoan/lay-thong-tin/${maNguoiDung}`);

    if (response.ok) {
      const userData = await response.json();

      // Cập nhật các thông tin cơ bản
      document.getElementById('hoTen').innerText = userData.hoTen;
      document.getElementById('gioiTinh').innerText = userData.gioiTinh;
      document.getElementById('soDienThoai').innerText = userData.soDienThoai;
      document.getElementById('email').innerText = userData.email;
      // Format lại ngày sinh từ yyyy-MM-dd sang dd-MM-yyyy
      const dateObj = new Date(userData.ngaySinh);
      const formattedNgaySinh = `${String(dateObj.getDate()).padStart(2, '0')}-${String(dateObj.getMonth() + 1).padStart(2, '0')}-${dateObj.getFullYear()}`;
      document.getElementById('ngaySinh').innerText = formattedNgaySinh;
      document.getElementById('cccd').innerText = userData.cccd;
      document.getElementById('trangThaiTaiKhoan').innerText = userData.trangThaiTaiKhoan;

      // Lấy mã
      const maDonVi = userData.maDonVi;
      const maBoMon = userData.maBoMon;
      const maVaiTro = userData.maVaiTro;

      // Gọi thêm các API để lấy tên tương ứng
      const [donViRes, boMonRes, vaiTroRes] = await Promise.all([
        fetch(`https://localhost:7085/api/DonViToChuc/lay-thong-tin/${maDonVi}`),
        maBoMon ? fetch(`https://localhost:7085/api/BoMon/lay-thong-tin/${maBoMon}`) : null,
        fetch(`https://localhost:7085/api/VaiTro/lay-thong-tin/${maVaiTro}`)
      ]);

      // Hiển thị tên đơn vị
      if (donViRes.ok) {
        const donViData = await donViRes.json();
        document.getElementById('maDonVi').innerText = donViData.tenDonVi;
      } else {
        document.getElementById('maDonVi').innerText = 'Không xác định';
      }

      // Hiển thị tên bộ môn
      if (boMonRes && boMonRes.ok) {
        const boMonData = await boMonRes.json();
        document.getElementById('maBoMon').innerText = boMonData.tenBoMon;
      } else {
        document.getElementById('maBoMon').innerText = 'Không có bộ môn';
      }

      // Hiển thị tên vai trò
      if (vaiTroRes.ok) {
        const vaiTroData = await vaiTroRes.json();
        document.getElementById('maVaiTro').innerText = vaiTroData.tenVaiTro;
      } else {
        document.getElementById('maVaiTro').innerText = 'Không xác định';
      }

      document.getElementById('userInfo').style.display = 'block';
    } else {
      alert('Không thể lấy thông tin người dùng');
    }
  } catch (error) {
    console.error('Lỗi khi gọi API:', error);
  }

  document.getElementById('userInfo').style.display = 'block';
}

// Xử lý sự kiện khi click vào "Thông tin tài khoản"
document.getElementById('thongTinTaiKhoanLink').addEventListener('click', function(event) {
  event.preventDefault();
  getUserInfo();
  showUserInfo();
});
document.getElementById('closeUserInfo').addEventListener('click', function () {
  document.getElementById('userInfo').style.display = 'none';
});

// Hiển thị userInfo và nền mờ
function showUserInfo() {
  document.getElementById('userInfo').style.display = 'block';
  document.getElementById('overlay').style.display = 'block';
}

// Ẩn userInfo và nền mờ
document.getElementById('closeUserInfo').addEventListener('click', function () {
  document.getElementById('userInfo').style.display = 'none';
  document.getElementById('overlay').style.display = 'none';
});

/// ===============================
// Tham chiếu đến các phần tử HTML
// ===============================
const sendOtpButton = document.getElementById("sendOtpButton");
const submitNewPasswordButton = document.getElementById("submitNewPasswordButton");

const otpModal = document.getElementById("otpModal");
const changePasswordModal = document.getElementById("changePasswordModal");

const emailInput = document.getElementById("emailInput");
const otpInput = document.getElementById("otpInput");
const newPassword = document.getElementById("newPassword");
const confirmPassword = document.getElementById("confirmPassword");

const loading = document.getElementById("loading");
const otpSentMessage = document.getElementById("otpSentMessage");
const passwordChangeMessage = document.getElementById("passwordChangeMessage");

const closeOtpModal = document.getElementById("closeOtpModal");
const closeChangePasswordModal = document.getElementById("closeChangePasswordModal");


// ===============================
// Mở modal gửi OTP
// ===============================
const changePasswordLink = document.querySelector('[data-action="change-password"]');
if (changePasswordLink) {
  changePasswordLink.addEventListener('click', function (event) {
    event.preventDefault();
    otpModal.style.display = 'block';
  });
}


// ===============================
// Gửi OTP về email
// ===============================
sendOtpButton.addEventListener('click', async function (event) {
  event.preventDefault();

  const email = emailInput.value.trim();
  if (!email) {
    alert("Vui lòng nhập email");
    return;
  }

  loading.style.display = 'block';

  try {
    const response = await fetch('https://localhost:7085/api/TaiKhoan/gui-ma-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    });

    loading.style.display = 'none';

    const responseText = await response.text();

    if (!response.ok) {
      throw new Error(responseText || "Không thể gửi mã OTP");
    }

    otpSentMessage.innerText = responseText;
    otpSentMessage.style.display = 'block';

    // Hiển thị modal nhập OTP sau 2 giây
    setTimeout(() => {
      otpModal.style.display = 'none';
      changePasswordModal.style.display = 'block';
    }, 2000);
  } catch (error) {
    loading.style.display = 'none';
    console.error("Lỗi gửi OTP:", error);
    alert("Có lỗi xảy ra khi gửi OTP: " + error.message);
  }
});


// ===============================
// Gửi yêu cầu đổi mật khẩu
// ===============================
submitNewPasswordButton.addEventListener('click', async function (event) {
  event.preventDefault();

  const email = emailInput.value.trim();
  const otp = otpInput.value.trim();
  const newPass = newPassword.value.trim();
  const confirmPass = confirmPassword.value.trim();

  if (!otp || !newPass || !confirmPass) {
    alert("Vui lòng nhập đầy đủ thông tin");
    return;
  }

  if (newPass !== confirmPass) {
    alert("Mật khẩu xác nhận không khớp");
    return;
  }

  try {
    const response = await fetch('https://localhost:7085/api/TaiKhoan/thay-doi-mat-khau', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, otp, newPassword: newPass })
    });

    const responseText = await response.text();

    if (!response.ok) {
      throw new Error(responseText || "Không thể đổi mật khẩu");
    }

    passwordChangeMessage.innerText = responseText;
    passwordChangeMessage.style.display = 'block';

    setTimeout(() => {
      changePasswordModal.style.display = 'none';
    }, 5000);
  } catch (error) {
    console.error("Lỗi đổi mật khẩu:", error);
    alert("Có lỗi xảy ra khi đổi mật khẩu: " + error.message);
  }
});


// ===============================
// Đóng các modal
// ===============================
closeOtpModal.addEventListener('click', () => {
  otpModal.style.display = 'none';
});

closeChangePasswordModal.addEventListener('click', () => {
  changePasswordModal.style.display = 'none';
});
