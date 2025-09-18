const API_BASE = "https://localhost:7085/api";

document.addEventListener("DOMContentLoaded", () => {
  const savedTab = localStorage.getItem('activeCategoryTab');
  if (savedTab) {
    const tabTrigger = document.querySelector(`#categoryTabs button[data-bs-target="${savedTab}"]`);
    if (tabTrigger) {
      const tab = new bootstrap.Tab(tabTrigger);
      tab.show();
    }
  }
  loadDanhMuc("DonViToChuc", "donviTableBody");
  loadDanhMuc("BoMon", "bomonTableBody");
  loadDanhMuc("LoaiThongBao", "loaitbTableBody");

  document.querySelectorAll(".search-input").forEach(input => {
    input.addEventListener("input", () => {
      const loai = input.dataset.type;
      const keyword = input.value.toLowerCase();
      filterTable(loai, keyword);
    });
  });
});

function openModal(type, item = null) {
  document.getElementById("modalCategoryType").value = type;

  if (item) {
    if (type === "donvitochuc") {
      document.getElementById("modalMaDanhMuc").value = item.maDonVi || "";
      document.getElementById("modalTenDanhMuc").value = item.tenDonVi || "";
    } else if (type === "bomon") {
      document.getElementById("modalMaDanhMuc").value = item.maBoMon || "";
      document.getElementById("modalTenDanhMuc").value = item.tenBoMon || "";
    } else if (type === "loaithongbao") {
      document.getElementById("modalMaDanhMuc").value = item.maLoaiThongBao || "";
      document.getElementById("modalTenDanhMuc").value = item.tenLoaiThongBao || "";
    } else {
      document.getElementById("modalMaDanhMuc").value = "";
      document.getElementById("modalTenDanhMuc").value = "";
    }
  } else {
    document.getElementById("modalMaDanhMuc").value = "";
    document.getElementById("modalTenDanhMuc").value = "";
  }

  document.getElementById("modalTitle").innerText = item ? "Cập nhật danh mục" : "Thêm danh mục";

  new bootstrap.Modal(document.getElementById("categoryModal")).show();
}


async function createCategory(type, data) {
  const apiUrl = {
    donvitochuc: `${API_BASE}/DonViToChuc`,
    bomon: `${API_BASE}/BoMon`,
    loaithongbao: `${API_BASE}/ThongBao/ThemLoaiThongBao`
  }[type];

  if (!apiUrl) throw new Error("API URL không hợp lệ cho tạo mới");

  const res = await fetch(apiUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });
  return res;
}

async function updateCategory(type, data) {
  const apiUrl = {
    donvitochuc: `${API_BASE}/DonViToChuc`,
    bomon: `${API_BASE}/BoMon`,
    loaithongbao: `${API_BASE}/ThongBao/CapNhatLoaiThongBao`
  }[type];

  if (!apiUrl) throw new Error("API URL không hợp lệ cho cập nhật");

  const res = await fetch(apiUrl, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });
  return res;
}

document.getElementById("btnSaveCategory").addEventListener("click", () => {
  const type = document.getElementById("modalCategoryType").value;
  const ma = document.getElementById("modalMaDanhMuc").value;
  const ten = document.getElementById("modalTenDanhMuc").value;
  const isEdit = !!ma;

  let data = {};
  if (type === "donvitochuc") {
    data = isEdit ? { maDonVi: ma, tenDonVi: ten } : { tenDonVi: ten };
  } else if (type === "bomon") {
    data = isEdit ? { maBoMon: ma, tenBoMon: ten } : { tenBoMon: ten };
  } else if (type === "loaithongbao") {
    data = isEdit ? { maLoaiThongBao: ma, tenLoaiThongBao: ten } : { tenLoaiThongBao: ten };
  } else {
    showMessageModal("Loại danh mục không hợp lệ");
    return;
  }

  showConfirmModal("Bạn có chắc chắn muốn lưu danh mục này?", async () => {
    console.log("Dữ liệu gửi đi:", data);

    try {
      let res;
      if (isEdit) {
        res = await updateCategory(type, data);
      } else {
        res = await createCategory(type, data);
      }

      if (res.ok) {
        showMessageModal("Lưu danh mục thành công!");
        setTimeout(() => location.reload(), 1500);
      } else {
        const err = await res.text();
        console.error("Lỗi trả về:", err);
        showMessageModal("Lỗi khi lưu danh mục: " + err);
      }
    } catch (error) {
      console.error("Lỗi khi gửi dữ liệu:", error);
      showMessageModal("Lỗi hệ thống!");
    }
  });
});



async function loadDanhMuc(loai, tableBodyId) {
  let url = `${API_BASE}/${loai}`;
  if (loai === "LoaiThongBao") {
    url = `${API_BASE}/ThongBao/danhsachloaithongbao`; 
  }

  try {
    const res = await fetch(url);
    const data = await res.json();
    const danhSach = data.$values || data;
    renderTable(danhSach, tableBodyId, loai);
  } catch (err) {
    console.error("Lỗi tải danh mục:", loai, err);
  }
}

function renderTable(data, tbodyId, loai) {
  const tbody = document.getElementById(tbodyId);
  tbody.innerHTML = data.map((item, index) => {
    let ma, ten;

    switch (loai) {
      case "DonViToChuc":
        ma = item.maDonVi;
        ten = item.tenDonVi;
        break;
      case "BoMon":
        ma = item.maBoMon;
        ten = item.tenBoMon;
        break;
      case "LoaiThongBao":
        ma = item.maLoaiThongBao;
        ten = item.tenLoaiThongBao;
        break;
    }

    return `
      <tr>
        <td>${index + 1}</td>
        <td>${ten}</td>
        <td>
          <button class="btn btn-sm btn-warning" onclick="editItem('${loai.toLowerCase()}', '${ma}', '${ten}')">Sửa</button>
        </td>
      </tr>
    `;
  }).join("");
}

function filterTable(loai, keyword) {
  const tbody = document.getElementById(`${loai.toLowerCase()}TableBody`);
  const rows = tbody.querySelectorAll("tr");
  rows.forEach(row => {
    const text = row.children[1].innerText.toLowerCase();
    row.style.display = text.includes(keyword) ? "" : "none";
  });
}

function editItem(loai, ma, ten) {
  let item = {};
  if (loai === "donvitochuc") {
    item = { maDonVi: ma, tenDonVi: ten };
  } else if (loai === "bomon") {
    item = { maBoMon: ma, tenBoMon: ten };
  } else if (loai === "loaithongbao") {
    item = { maLoaiThongBao: ma, tenLoaiThongBao: ten };
  }
  openModal(loai, item);
}


document.querySelectorAll('#categoryTabs button[data-bs-toggle="tab"]').forEach(tabBtn => {
  tabBtn.addEventListener('shown.bs.tab', event => {
    const activeTab = event.target.getAttribute('data-bs-target'); // vd: "#donvi", "#bomon"
    localStorage.setItem('activeCategoryTab', activeTab);
  });
});

function showConfirmModal(message, onConfirm) {
  document.getElementById("confirmActionModalBody").textContent = message;
  const modalElement = document.getElementById("confirmActionModal");
  const modal = new bootstrap.Modal(modalElement);

  // Xóa listener cũ và gắn mới
  const oldBtn = document.getElementById("confirmYesBtn");
  const newBtn = oldBtn.cloneNode(true);
  oldBtn.parentNode.replaceChild(newBtn, oldBtn);

  newBtn.addEventListener("click", () => {
    modal.hide();
    onConfirm(); // Thực thi hành động sau khi người dùng xác nhận
  });

  modal.show();
}

function showMessageModal(message) {
  document.getElementById("messageModalBody").textContent = message;
  const modal = new bootstrap.Modal(document.getElementById("messageModal"));
  modal.show();
}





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


document.querySelectorAll('.has-submenu').forEach(item => {
  item.addEventListener('click', (e) => {
    // Đảm bảo chỉ xử lý khi click vào <a> của menu chính, không phải submenu
    if (e.target.tagName !== 'A' || e.target.closest('.submenu')) return;

    const submenu = item.querySelector('.submenu');
    item.classList.toggle('active');

    // Toggle submenu hiển thị
    if (submenu) {
      submenu.style.display = submenu.style.display === 'block' ? 'none' : 'block';
    }
  });
});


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
