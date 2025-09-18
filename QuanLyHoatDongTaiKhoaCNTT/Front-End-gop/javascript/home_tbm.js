/* Logic chung cho trang chính */
document.addEventListener('DOMContentLoaded', () => {
  const avatar = document.getElementById('avatar');
  if (avatar) {
    avatar.addEventListener('click', () => {
      const dropdown = document.getElementById('avatarDropdown');
      if (dropdown) {
        dropdown.classList.toggle('active');
      } else {
        console.warn('Không tìm thấy phần tử avatarDropdown.');
      }
    });
  } else {
    console.warn('Không tìm thấy phần tử avatar.');
  }

  const logout = document.getElementById('logout');
  if (logout) {
    logout.addEventListener('click', () => {
      const logoutModal = document.getElementById('logoutModal');
      if (logoutModal) {
        logoutModal.style.display = 'block';
      } else {
        console.warn('Không tìm thấy phần tử logoutModal.');
      }
    });
  } else {
    console.warn('Không tìm thấy phần tử logout.');
  }

  const closeModal = document.getElementById('closeModal');
  if (closeModal) {
    closeModal.addEventListener('click', () => {
      const logoutModal = document.getElementById('logoutModal');
      if (logoutModal) {
        logoutModal.style.display = 'none';
      }
    });
  } else {
    console.warn('Không tìm thấy phần tử closeModal.');
  }

  const cancelLogout = document.getElementById('cancelLogout');
  if (cancelLogout) {
    cancelLogout.addEventListener('click', () => {
      const logoutModal = document.getElementById('logoutModal');
      if (logoutModal) {
        logoutModal.style.display = 'none';
      }
    });
  } else {
    console.warn('Không tìm thấy phần tử cancelLogout.');
  }

  const confirmLogout = document.getElementById('confirmLogout');
  if (confirmLogout) {
    confirmLogout.addEventListener('click', () => {
      localStorage.removeItem('token');
      window.location.replace('/dangnhap.html');
    });
  } else {
    console.warn('Không tìm thấy phần tử confirmLogout.');
  }

  const hamburger = document.getElementById('hamburger');
  if (hamburger) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('active');
      const sidebar = document.getElementById('sidebar');
      if (sidebar) {
        sidebar.classList.toggle('show');
      } else {
        console.warn('Không tìm thấy phần tử sidebar.');
      }
    });
  } else {
    console.warn('Không tìm thấy phần tử hamburger.');
  }

  const manageWorkItem = document.querySelector('.has-submenu');
  if (manageWorkItem) {
    manageWorkItem.addEventListener('click', (e) => {
      if (e.target.tagName !== 'A' || e.target.closest('.submenu')) return;
      const submenu = manageWorkItem.querySelector('.submenu');
      if (submenu) {
        manageWorkItem.classList.toggle('active');
        submenu.style.display = submenu.style.display === 'block' ? 'none' : 'block';
      } else {
        console.warn('Không tìm thấy phần tử submenu.');
      }
    });
  } else {
    console.warn('Không tìm thấy phần tử has-submenu.');
  }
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

// Hàm giải mã JWT và lấy mã người dùng
function getUserIdFromToken() {
  const token = localStorage.getItem('token');
  if (!token) {
    console.error('Token không tồn tại');
    return null;
  }
  try {
    const decodedToken = jwt_decode(token);
    return decodedToken["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"];
  } catch (error) {
    console.error('Lỗi khi giải mã token:', error);
    return null;
  }
}

// Xử lý chỉnh sửa thông tin tài khoản
let originalUserData = {};

// Lưu dữ liệu gốc để có thể phục hồi nếu người dùng đóng mà không cập nhật
originalUserData = {
  hoTen: document.getElementById('hoTen').innerText,
  gioiTinh: document.getElementById('gioiTinh').innerText,
  soDienThoai: document.getElementById('soDienThoai').innerText,
  email: document.getElementById('email').innerText,
  ngaySinh: document.getElementById('ngaySinh').innerText,
  cccd: document.getElementById('cccd').innerText,
  maDonVi: document.getElementById('maDonVi').innerText,
  maBoMon: document.getElementById('maBoMon').innerText,
  maVaiTro: document.getElementById('maVaiTro').innerText,
  trangThaiTaiKhoan: document.getElementById('trangThaiTaiKhoan').innerText
};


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
document.getElementById('editButton').addEventListener('click', function () {
  const editableFields = document.querySelectorAll('#userInfo span');
  editableFields.forEach(field => {
    // Nếu KHÔNG phải các trường không được sửa thì mới cho contentEditable
    if (!['maDonVi', 'maBoMon', 'maVaiTro', 'trangThaiTaiKhoan'].includes(field.id)) {
      field.contentEditable = true;
      field.style.backgroundColor = '#f5f5f5';
    }
  });

  document.getElementById('editButton').style.display = 'none';
  document.getElementById('updateButton').style.display = 'inline-block';
});



document.getElementById('updateButton').addEventListener('click', async function () {
  const maNguoiDung = getUserIdFromToken();

  if (!maNguoiDung) {
    alert('Không thể lấy mã người dùng từ token');
    return;
  }

  const updatedUserInfo = {
    hoTen: document.getElementById('hoTen').innerText,
    gioiTinh: document.getElementById('gioiTinh').innerText,
    soDienThoai: document.getElementById('soDienThoai').innerText,
    email: document.getElementById('email').innerText,
    ngaySinh: document.getElementById('ngaySinh').innerText,
    cccd: document.getElementById('cccd').innerText,
  };

  try {
    const response = await fetch(`https://localhost:7085/cap-nhat-thong-tin/${maNguoiDung}`, {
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

    } else {
      const errorRes = await response.json();
      alert(errorRes.message || 'Cập nhật không thành công');
    }
  } catch (error) {
    console.error('Lỗi khi gọi API:', error);
    alert('Đã xảy ra lỗi, vui lòng thử lại.');
  }
});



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
document.getElementById('thongTinTaiKhoanLink').addEventListener('click', function (event) {
  event.preventDefault();
  getUserInfo();
  showUserInfo();
});
document.getElementById('closeUserInfo').addEventListener('click', function () {
  // Nếu đang chỉnh sửa mà đóng thì khôi phục dữ liệu gốc
  const updateButtonVisible = document.getElementById('updateButton').style.display === 'inline-block';
  if (updateButtonVisible) {
    // Khôi phục dữ liệu gốc
    for (const [key, value] of Object.entries(originalUserData)) {
      const el = document.getElementById(key);
      if (el) {
        el.innerText = value;
        el.contentEditable = false;
        el.style.backgroundColor = '';
      }
    }
    // Hiện nút chỉnh sửa lại, ẩn nút cập nhật
    document.getElementById('editButton').style.display = 'inline-block';
    document.getElementById('updateButton').style.display = 'none';
  }

  document.getElementById('userInfo').style.display = 'none';
  document.getElementById('overlay').style.display = 'none';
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

// Đổi mật khẩu
document.addEventListener('DOMContentLoaded', () => {
  const changePasswordLink = document.querySelector('[data-action="change-password"]');
  if (changePasswordLink) {
    changePasswordLink.addEventListener('click', function (event) {
      event.preventDefault();
      const otpModal = document.getElementById('otpModal');
      if (otpModal) {
        otpModal.style.display = 'block';
      } else {
        console.warn('Không tìm thấy phần tử otpModal.');
      }
    });
  } else {
    console.warn('Không tìm thấy phần tử change-password.');
  }

  const sendOtpButton = document.getElementById('sendOtpButton');
  if (sendOtpButton) {
    sendOtpButton.addEventListener('click', async function (event) {
      event.preventDefault();
      const emailInput = document.getElementById('emailInput');
      const email = emailInput?.value.trim() || '';
      if (!email) {
        alert("Vui lòng nhập email");
        return;
      }
      const token = localStorage.getItem('token');
      if (!token) {
        alert("Chưa đăng nhập hoặc token không tồn tại");
        return;
      }
      const tokenPayload = JSON.parse(atob(token.split('.')[1]));
      const emailFromToken = tokenPayload.email;
      if (email !== emailFromToken) {
        alert("Email không khớp với tài khoản đang đăng nhập!");
        return;
      }
      const loading = document.getElementById('loading');
      if (loading) loading.style.display = 'block';
      try {
        const response = await fetch('https://localhost:7085/api/TaiKhoan/gui-ma-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email })
        });
        if (loading) loading.style.display = 'none';
        const responseText = await response.text();
        if (!response.ok) {
          throw new Error(responseText || "Không thể gửi mã OTP");
        }
        const otpSentMessage = document.getElementById('otpSentMessage');
        if (otpSentMessage) {
          otpSentMessage.innerText = responseText;
          otpSentMessage.style.display = 'block';
        }
        setTimeout(() => {
          const otpModal = document.getElementById('otpModal');
          const changePasswordModal = document.getElementById('changePasswordModal');
          if (otpModal && changePasswordModal) {
            otpModal.style.display = 'none';
            changePasswordModal.style.display = 'block';
          }
        }, 2000);
      } catch (error) {
        if (loading) loading.style.display = 'none';
        console.error("Lỗi gửi OTP:", error);
        alert("Có lỗi xảy ra khi gửi OTP: " + error.message);
      }
    });
  } else {
    console.warn('Không tìm thấy phần tử sendOtpButton.');
  }

  const submitNewPasswordButton = document.getElementById('submitNewPasswordButton');
  if (submitNewPasswordButton) {
    submitNewPasswordButton.addEventListener('click', async function (event) {
      event.preventDefault();
      const email = document.getElementById('emailInput')?.value.trim() || '';
      const otp = document.getElementById('otpInput')?.value.trim() || '';
      const newPass = document.getElementById('newPassword')?.value.trim() || '';
      const confirmPass = document.getElementById('confirmPassword')?.value.trim() || '';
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
        const passwordChangeMessage = document.getElementById('passwordChangeMessage');
        if (passwordChangeMessage) {
          passwordChangeMessage.innerText = responseText;
          passwordChangeMessage.style.display = 'block';
        }
        setTimeout(() => {
          const changePasswordModal = document.getElementById('changePasswordModal');
          if (changePasswordModal) {
            changePasswordModal.style.display = 'none';
          }
        }, 5000);
      } catch (error) {
        console.error("Lỗi đổi mật khẩu:", error);
        alert("Có lỗi xảy ra khi đổi mật khẩu: " + error.message);
      }
    });
  } else {
    console.warn('Không tìm thấy phần tử submitNewPasswordButton.');
  }

  const closeOtpModal = document.getElementById('closeOtpModal');
  if (closeOtpModal) {
    closeOtpModal.addEventListener('click', () => {
      const otpModal = document.getElementById('otpModal');
      if (otpModal) {
        otpModal.style.display = 'none';
      }
    });
  } else {
    console.warn('Không tìm thấy phần tử closeOtpModal.');
  }

  const closeChangePasswordModal = document.getElementById('closeChangePasswordModal');
  if (closeChangePasswordModal) {
    closeChangePasswordModal.addEventListener('click', () => {
      const changePasswordModal = document.getElementById('changePasswordModal');
      if (changePasswordModal) {
        changePasswordModal.style.display = 'none';
      }
    });
  } else {
    console.warn('Không tìm thấy phần tử closeChangePasswordModal.');
  }
});

// Trang chủ
function goToHome() {
  const main = document.querySelector("main");
  const thuContainer = document.getElementById("thuContainer");
  const composeButton = document.getElementById("composeButton");
  const approvalPanel = document.getElementById("approvalPanel");
  const taskManagementContainer = document.getElementById("taskManagementContainer");
  const taskAssignmentContainer = document.getElementById("taskAssignmentContainer");

  if (main) main.style.display = "block";
  if (thuContainer) thuContainer.style.display = "none";
  if (composeButton) composeButton.style.display = "none";
  if (approvalPanel) approvalPanel.style.display = "none";
  if (taskManagementContainer) taskManagementContainer.style.display = "none";
  if (taskAssignmentContainer) taskAssignmentContainer.style.display = "none";
}

document.addEventListener('DOMContentLoaded', () => {
  const trangChuLink = document.getElementById("trangChuLink");
  if (trangChuLink) {
    trangChuLink.addEventListener("click", goToHome);
  } else {
    console.warn('Không tìm thấy phần tử trangChuLink.');
  }
});

///-----------------------------
// hộp thư
//------------------------------
let toanBoThu = [];       // lưu toàn bộ danh sách thư
let currentPage = 1;
const pageSize = 6;

function showMailbox() {
  document.querySelector("main").style.display = "none";
  document.getElementById("thuContainer").style.display = "block";
  document.getElementById("composeButton").style.display = "inline-block";
  document.getElementById('approvalPanel').style.display = 'none';
  loadMailbox("inbox");
}

function loadMailbox(type) {
  const token = localStorage.getItem("token");
  if (!token) return alert("Bạn chưa đăng nhập.");
  const decoded = jwt_decode(token);
  const maNguoiDung = decoded["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"];

  if (type === "delete") {
    loadDeletedMails(maNguoiDung, token);
    document.getElementById("forwardBtn").style.display = "none";
    document.getElementById("replyBtn").style.display = "none";
    document.getElementById("phanTrang").style.display = "none";  // 🛠 THÊM DÒNG NÀY
    return;
  }

  if (type === "draft") {
    loadDraftMails();
    document.getElementById("forwardBtn").style.display = "none";
    document.getElementById("replyBtn").style.display = "none";
    document.getElementById("phanTrang").style.display = "none";  // 🛠 THÊM DÒNG NÀY
    return;
  }



  const mailList = document.getElementById("thuList"); // sửa lại đúng id
  mailList.innerHTML = "<li>Đang tải...</li>";

  let endpoint = type === "inbox"
    ? `https://localhost:7085/api/Thu/thu-da-nhan/${maNguoiDung}`
    : `https://localhost:7085/api/Thu/thu-da-gui/${maNguoiDung}`;

  fetch(endpoint, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  })
    .then(response => response.json())
    .then(data => {
      const danhSachThu = data.$values || [];
      
      if (type === "inbox" || type === "sent") {
        toanBoThu = danhSachThu;
        currentPage = 1;
        hienThiTrangThu(currentPage, type);
        document.getElementById("phanTrang").style.display = "flex";
      } else {
        // Không phân trang
        hienThiTatCaThu(danhSachThu, type); // thêm hàm này ở bước dưới
        document.getElementById("phanTrang").style.display = "none";
      }
    })
    .catch(error => {
      console.error("Lỗi:", error);
      thuList.innerHTML = "<li>Lỗi khi tải dữ liệu.</li>";
    })
    .finally(() => {
      // Hiển thị nút dựa trên loại hộp thư
      if (type === "inbox") {
        replyBtn.style.display = "inline-block";
        forwardBtn.style.display = "inline-block";
        document.getElementById("continueDraftBtn").style.display = "none";
      } else if (type === "sent") {
        replyBtn.style.display = "none";
        forwardBtn.style.display = "inline-block";
        document.getElementById("continueDraftBtn").style.display = "none";
      } else {
        replyBtn.style.display = "none";
        forwardBtn.style.display = "none";
      }
    });
}

function hienThiTrangThu(trang, type) {
  const mailList = document.getElementById("thuList");
  mailList.innerHTML = "";

  const batDau = (trang - 1) * pageSize;
  const ketThuc = batDau + pageSize;
  const danhSachTrang = toanBoThu.slice(batDau, ketThuc);

  if (danhSachTrang.length === 0) {
    mailList.innerHTML = "<li class='mail-item'>Không có thư.</li>";
    return;
  }

  if (type === "inbox") updateUnreadBadge(toanBoThu);

  danhSachTrang.forEach(thu => {
    const li = document.createElement("li");
    li.className = "mail-item";
    if (!thu.trangThaiDoc && type === "inbox") {
      li.classList.add("unread");
    }

    li.innerHTML = `
      <div class="mail-item-content">
        <input type="checkbox" class="mail-checkbox custom-checkbox" onclick="event.stopPropagation()" data-ma-thu="${thu.maThu}">
        <div class="mail-text">
          <div class="mail-title">${thu.tieuDe}</div>
          <div class="mail-body">${thu.noiDung}</div>
        </div>
        <div class="mail-date">${hienThoiGianGui(thu.ngayGui, thu.gioGui)}</div>
      </div>
    `;

    li.dataset.type = type;

    // Xử lý click vào từng thư
    li.addEventListener("click", () => {
      const isInbox = type === "inbox";
      originalMail = thu;

      // Gửi API đánh dấu đã đọc nếu là inbox và chưa đọc
      if (isInbox && !thu.trangThaiDoc) {
        const token = localStorage.getItem("token");
        const decoded = jwt_decode(token);
        const maNguoiDung = decoded["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"];
        fetch("https://localhost:7085/api/Thu/cap-nhat-da-doc", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            maThu: thu.maThu,
            maNguoiNhan: maNguoiDung
          })
        }).then(() => li.classList.remove("unread"));
      }

      // Hiển thị popup chi tiết
      const token = localStorage.getItem("token");
      const decoded = jwt_decode(token);
      const nguoiGui = isInbox ? thu.nguoiGui?.email || "Không có" : decoded.email;
      const nguoiNhan = isInbox
        ? decoded.email
        : (thu.danhSachNguoiNhan?.$values || []).map(n => n.nguoiNhan?.email).join(", ") || "Không có";
      const baseUrl = "https://localhost:7085";
      const tapTin = thu.tapTinDinhKem?.$values?.length > 0
        ? thu.tapTinDinhKem.$values.map(f => `<a href="${baseUrl}${f.duongDan}" target="_blank">${f.tenTapTin}</a>`).join(", ")
        : "Không có";

      document.getElementById("popupNguoiGui").textContent = nguoiGui;
      document.getElementById("popupNguoiNhan").textContent = nguoiNhan;
      document.getElementById("popupTieuDe").textContent = thu.tieuDe || "Không có";
      document.getElementById("popupNoiDung").textContent = thu.noiDung || "Không có";
      document.getElementById("popupTapTin").innerHTML = tapTin;
      document.getElementById("popupNgayGui").textContent = new Date(thu.ngayGui).toLocaleDateString();

      document.getElementById("mailDetailPopup").style.display = "block";
      document.getElementById("mailOverlay").style.display = "block";
    });

    mailList.appendChild(li);
  });

  capNhatPhanTrang(toanBoThu.length);

  // Checkbox xử lý xóa
  const checkboxes = document.querySelectorAll(".mail-checkbox");
  const selectAll = document.getElementById("selectAllCheckbox");
  const deleteButton = document.getElementById("deleteButton");

  if (selectAll && deleteButton) {
    selectAll.checked = false;
    deleteButton.style.display = "none";

    selectAll.onchange = () => {
      checkboxes.forEach(cb => cb.checked = selectAll.checked);
      deleteButton.style.display = selectAll.checked ? "inline-block" : "none";
    };

    checkboxes.forEach(cb => {
      cb.onchange = () => {
        const anyChecked = Array.from(checkboxes).some(c => c.checked);
        deleteButton.style.display = anyChecked ? "inline-block" : "none";
      };
    });
  }
}

function hienThiTatCaThu(danhSachThu, type) {
  const mailList = document.getElementById("thuList");
  mailList.innerHTML = "";

  if (!Array.isArray(danhSachThu) || danhSachThu.length === 0) {
    mailList.innerHTML = "<li class='mail-item'>Không có thư.</li>";
    return;
  }

  danhSachThu.forEach(thu => {
    const li = document.createElement("li");
    li.className = "mail-item";

    li.innerHTML = `
      <div class="mail-item-content">
        <input type="checkbox" class="mail-checkbox custom-checkbox" onclick="event.stopPropagation()" data-ma-thu="${thu.maThu}">
        <div class="mail-text">
          <div class="mail-title">${thu.tieuDe}</div>
          <div class="mail-body">${thu.noiDung}</div>
        </div>
        <div class="mail-date">${hienThoiGianGui(thu.ngayGui, thu.gioGui)}</div>
      </div>
    `;
    
    li.dataset.type = type;
    mailList.appendChild(li);
  });
}



function chuyenTrang(huong) {
  const tongTrang = Math.ceil(toanBoThu.length / pageSize);
  currentPage += huong;
  if (currentPage < 1) currentPage = 1;
  if (currentPage > tongTrang) currentPage = tongTrang;
  hienThiTrangThu(currentPage, currentTab);
}

function capNhatPhanTrang(tongSoThu) {
  const tongTrang = Math.ceil(tongSoThu / pageSize);
  document.getElementById("soTrang").textContent = `Trang ${currentPage} / ${tongTrang}`;
}

function hienThoiGianGui(ngayGui, gioGui) {
  const ngay = new Date(ngayGui);
  if (gioGui) {
    const [gio, phut, giay] = gioGui.split(":");
    ngay.setHours(parseInt(gio), parseInt(phut), parseInt(giay));
  }

  const bayGio = new Date();
  const khoangCach = bayGio - ngay;

  const giayTruoc = Math.floor(khoangCach / 1000);
  const phutTruoc = Math.floor(giayTruoc / 60);
  const gioTruoc = Math.floor(phutTruoc / 60);
  const ngayTruoc = Math.floor(gioTruoc / 24);

  if (giayTruoc < 60) return "Vừa gửi xong";
  if (phutTruoc < 60) return `${phutTruoc} phút trước`;
  if (gioTruoc < 24) return `${gioTruoc} giờ trước`;
  if (ngayTruoc <= 3) return `${ngayTruoc} ngày trước`;
  return ngay.toLocaleDateString();
}

function appendThuTimKiem(data, type) {
  const mailList = document.getElementById("thuListTimKiem");
  mailList.innerHTML = "";

  const danhSachThu = data.$values || [];
  const token = localStorage.getItem("token");
  const decoded = jwt_decode(token);
  const maNguoiDung = decoded["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"];

  danhSachThu.forEach(thu => {
    const li = document.createElement("li");
    li.className = "mail-item";

    if (type === "inbox" && !thu.trangThaiDoc) {
      li.classList.add("unread");
    }

    li.innerHTML = `
      <div class="mail-item-content">
        <input type="checkbox" class="mail-checkbox custom-checkbox" onclick="event.stopPropagation()" data-ma-thu="${thu.maThu}">
        <div class="mail-text">
          <div class="mail-title">${thu.tieuDe}</div>
          <div class="mail-body">${thu.noiDung}</div>
        </div>
        <div class="mail-date">${new Date(thu.ngayGui).toLocaleDateString()}</div>
      </div>
    `;

    mailList.appendChild(li);

    li.addEventListener("click", () => {
      const isInbox = type === "inbox";
      originalMail = thu;

      // Nếu là thư đến và chưa đọc thì cập nhật trạng thái đọc
      if (isInbox && !thu.trangThaiDoc) {
        fetch("https://localhost:7085/api/Thu/cap-nhat-da-doc", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            maThu: thu.maThu,
            maNguoiNhan: maNguoiDung
          })
        })
          .then(res => res.json())
          .then(() => {
            li.classList.remove("unread");
          })
          .catch(err => {
            console.error("Lỗi khi cập nhật trạng thái đọc:", err);
          });
      }

      const nguoiGui = isInbox ? thu.nguoiGui?.email || "Không có" : decoded.email;
      const nguoiNhan = isInbox
        ? decoded.email
        : (thu.danhSachNguoiNhan?.$values || []).map(n => n.nguoiNhan?.email).join(", ") || "Không có";
      const tieuDe = thu.tieuDe || "Không có";
      const noiDung = thu.noiDung || "Không có";
      const ngayGui = new Date(thu.ngayGui).toLocaleDateString();
      const baseUrl = "https://localhost:7085";
      const tapTin = thu.tapTinDinhKem?.$values?.length > 0
        ? thu.tapTinDinhKem.$values.map(f =>
          `<a href="${baseUrl}${f.duongDan}" target="_blank">${f.tenTapTin}</a>`
        ).join(", ")
        : "Không có";

      document.getElementById("popupNguoiGui").textContent = nguoiGui;
      document.getElementById("popupNguoiNhan").textContent = nguoiNhan;
      document.getElementById("popupTieuDe").textContent = tieuDe;
      document.getElementById("popupNoiDung").textContent = noiDung;
      document.getElementById("popupTapTin").innerHTML = tapTin;
      document.getElementById("popupNgayGui").textContent = ngayGui;

      document.getElementById("mailDetailPopup").style.display = "block";
      document.getElementById("mailOverlay").style.display = "block";

      // Hiển thị hoặc ẩn các nút hành động
      if (type === "inbox") {
        document.getElementById("replyBtn").style.display = "inline-block";
        document.getElementById("forwardBtn").style.display = "inline-block";
        document.getElementById("continueDraftBtn").style.display = "none";

      } else if (type === "sent") {
        document.getElementById("replyBtn").style.display = "none";
        document.getElementById("forwardBtn").style.display = "inline-block";
        document.getElementById("continueDraftBtn").style.display = "none";
      } else {
        document.getElementById("replyBtn").style.display = "none";
        document.getElementById("forwardBtn").style.display = "none";
      }
    });
  });
}




let currentTab = "inbox"; // mặc định là tab Thư đến


function updateUnreadBadge(thuDenList) {
  const soChuaDoc = thuDenList.filter(thu => !thu.trangThaiDoc).length;
  const badges = document.querySelectorAll("#unreadBadge");

  badges.forEach(badge => {
    if (soChuaDoc > 0) {
      badge.textContent = soChuaDoc;
      badge.style.display = "inline-block";
    } else {
      badge.style.display = "none";
    }
  });
}

// Khi trang chủ được tải, đảm bảo dấu chấm đỏ sẽ hiển thị
document.addEventListener("DOMContentLoaded", function () {
  loadMailbox("inbox"); // Tải thư đến ngay khi trang được tải
});


document.getElementById("deleteButton").addEventListener("click", () => {
  const token = localStorage.getItem("token");
  if (!token) return alert("Bạn chưa đăng nhập.");
  const decoded = jwt_decode(token);
  const maNguoiDung = decoded["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"];

  const selected = document.querySelectorAll(".mail-checkbox:checked");
  if (selected.length === 0) return;

  if (!confirm("Bạn có chắc chắn muốn xóa các thư đã chọn?")) return;

  selected.forEach(cb => {
    const maThu = cb.dataset.maThu;
    const li = cb.closest("li");
    const type = li.dataset.type;

    const url = type === "inbox"
      ? `https://localhost:7085/api/Thu/thu-da-nhan?maThu=${maThu}&maNguoiNhan=${maNguoiDung}`
      : `https://localhost:7085/api/Thu/thu-da-gui?maThu=${maThu}&maNguoiGui=${maNguoiDung}`;

    fetch(url, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
      .then(res => res.json())
      .then(() => {
        li.remove();
      })
      .catch(err => console.error("Lỗi khi xóa:", err));
  });

  // Sau khi xóa xong, ẩn nút xóa và bỏ chọn tất cả
  document.getElementById("selectAllCheckbox").checked = false;
  document.getElementById("deleteButton").style.display = "none";
});


function closeMailDetail() {
  document.getElementById("mailDetailPopup").style.display = "none";
  document.getElementById("mailOverlay").style.display = "none";
}



// Gắn sự kiện click vào cả 2 nơi: header và sidebar
document.getElementById("hopThuLink").addEventListener("click", showMailbox);
document.querySelectorAll("aside.sidebar a").forEach(link => {
  if (link.textContent.includes("📬 Hộp thư")) {
    link.addEventListener("click", showMailbox);
  }
});

// Gắn sự kiện click vào tab Thư đến / Đã gửi
document.querySelectorAll(".thu-tab").forEach(tab => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".thu-tab").forEach(t => t.classList.remove("active"));
    tab.classList.add("active");
    currentTab = tab.dataset.tab; // Cập nhật tab hiện tại
    loadMailbox(currentTab);
  });
});

//Tìm kiếm thư
function timKiemThu() {
  const token = localStorage.getItem("token");
  if (!token) return alert("Bạn chưa đăng nhập.");

  const decoded = jwt_decode(token);
  const maNguoiDung = decoded["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"];
  const email = document.getElementById("searchEmail").value.trim();

  if (!email) return alert("Vui lòng nhập email để tìm kiếm.");

  document.getElementById("thuList").style.display = "none";
  const thuListTimKiem = document.getElementById("thuListTimKiem");
  thuListTimKiem.style.display = "block";
  thuListTimKiem.innerHTML = "";

  let endpoint;
  if (currentTab === "inbox") {
    endpoint = `https://localhost:7085/api/Thu/tim-thu-da-nhan?maNguoiDung=${maNguoiDung}&email=${encodeURIComponent(email)}`;
  } else if (currentTab === "sent") {
    endpoint = `https://localhost:7085/api/Thu/tim-thu-da-gui?maNguoiDung=${maNguoiDung}&email=${encodeURIComponent(email)}`;
  } else {
    return; // không xác định tab
  }

  fetch(endpoint, {
    headers: { Authorization: `Bearer ${token}` }
  })
    .then(res => res.json())
    .then(data => {
      if (data && data.$values && data.$values.length > 0) {
        appendThuTimKiem(data, currentTab);
      } else {
        alert("Không tìm thấy thư nào.");
      }
    })
    .catch(err => console.error("Lỗi tìm kiếm:", err));
}

document.querySelectorAll("#hopThuLink").forEach(link => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    showMailbox();
    clearSearch(); // Ẩn kết quả tìm kiếm nếu đang hiển thị
    setActiveTab("inbox");
    loadMailbox("inbox");
  });
});

document.querySelectorAll(".thu-tab").forEach(tab => {
  tab.addEventListener("click", () => {
    const tabType = tab.dataset.tab;
    clearSearch(); // Ẩn kết quả tìm kiếm
    setActiveTab(tabType);
    loadMailbox(tabType);
  });
});

function clearSearch() {
  document.getElementById("thuListTimKiem").style.display = "none";
  document.getElementById("thuList").style.display = "block";
  document.getElementById("searchEmail").value = "";
}

function setActiveTab(type) {
  document.querySelectorAll(".thu-tab").forEach(tab => {
    tab.classList.remove("active");
    if (tab.dataset.tab === type) {
      tab.classList.add("active");
    }
  });
}

function loadDeletedMails(maNguoiDung, token) {
  const mailList = document.getElementById("thuList");
  mailList.innerHTML = "<li>Đang tải...</li>";

  fetch(`https://localhost:7085/api/Thu/da-xoa/${maNguoiDung}`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  })
    .then(async res => {
      if (res.status === 404) {
        mailList.innerHTML = "<li class='mail-item'>Không có thư đã xóa.</li>";
        // Ẩn các nút không dùng
        document.getElementById("deleteButton").style.display = "none";
        document.getElementById("selectAllCheckbox").style.display = "none";
        return;
      }

      if (!res.ok) {
        throw new Error(`Lỗi server: ${res.status}`);
      }

      const data = await res.json();
      const danhSachThu = data.$values || [];
      mailList.innerHTML = "";
      const now = new Date();

      if (danhSachThu.length === 0) {
        mailList.innerHTML = "<li class='mail-item'>Không có thư đã xóa.</li>";
        document.getElementById("deleteButton").style.display = "none";
        document.getElementById("selectAllCheckbox").style.display = "none";
        return;
      }

      for (const thu of danhSachThu) {
        const ngayXoa = new Date(thu.ngayXoa);
        const diffDays = Math.floor((now - ngayXoa) / (1000 * 60 * 60 * 24));

        if (diffDays > 30) {
          await fetch(`https://localhost:7085/api/Thu/xoa-thu-db/${thu.maThu}`, {
            method: "DELETE"
          });
          continue;
        }

        const li = document.createElement("li");
        li.className = "mail-item";
        const thoiGian = hienThoiGianGui(thu.ngayXoa, thu.gioXoa);

        li.innerHTML = `
          <div class="mail-item-content">
            <div class="mail-text">
              <div class="mail-title">${thu.tieuDe}</div>
              <div class="mail-body">${thu.noiDung}</div>
            </div>
            <div class="mail-date">${thoiGian}</div>
          </div>
          <button class="delete-permanent-btn" style="margin-left: auto; background-color: #dc2626; color: white; border: none; padding: 4px 8px; border-radius: 4px; cursor: pointer;">
            Xóa vĩnh viễn
          </button>
        `;

        li.dataset.type = "delete";

        // Mở popup chi tiết
        li.querySelector(".mail-item-content").addEventListener("click", () => {
          const nguoiGui = thu.nguoiGui?.email || "Không có";
          const nguoiNhan = (thu.danhSachNguoiNhan?.$values || [])
            .map(n => n.nguoiNhan?.email).join(", ") || "Không có";
          const tieuDe = thu.tieuDe || "Không có";
          const noiDung = thu.noiDung || "Không có";
          const ngayGui = new Date(thu.ngayGui).toLocaleDateString();
          const baseUrl = "https://localhost:7085";
          const tapTin = thu.tapTinDinhKem?.$values?.length > 0
            ? thu.tapTinDinhKem.$values.map(f =>
              `<a href="${baseUrl}${f.duongDan}" target="_blank">${f.tenTapTin}</a>`).join(", ")
            : "Không có";

          document.getElementById("popupNguoiGui").textContent = nguoiGui;
          document.getElementById("popupNguoiNhan").textContent = nguoiNhan;
          document.getElementById("popupTieuDe").textContent = tieuDe;
          document.getElementById("popupNoiDung").textContent = noiDung;
          document.getElementById("popupTapTin").innerHTML = tapTin;
          document.getElementById("popupNgayGui").textContent = ngayGui;

          document.getElementById("mailDetailPopup").style.display = "block";
          document.getElementById("mailOverlay").style.display = "block";
        });

        // Xóa vĩnh viễn
        li.querySelector(".delete-permanent-btn").addEventListener("click", async (e) => {
          e.stopPropagation();
          if (!confirm("Bạn có chắc chắn muốn xóa vĩnh viễn thư này?")) return;

          const res = await fetch(`https://localhost:7085/api/Thu/xoa-thu-db/${thu.maThu}`, {
            method: "DELETE"
          });

          if (res.ok) {
            alert("Đã xóa thư vĩnh viễn.");
            loadDeletedMails(maNguoiDung, token);
          } else {
            alert("Lỗi khi xóa thư.");
          }
        });

        mailList.appendChild(li);
      }

      // Ẩn các nút không dùng trong chế độ thư đã xóa
      document.getElementById("deleteButton").style.display = "none";
      document.getElementById("selectAllCheckbox").style.display = "none";
      document.getElementById("continueDraftBtn").style.display = "none";
    })
    .catch(err => {
      console.error("Lỗi khi tải thư đã xóa:", err);
      mailList.innerHTML = "<li class='mail-item'>Lỗi khi tải dữ liệu.</li>";
      document.getElementById("deleteButton").style.display = "none";
      document.getElementById("selectAllCheckbox").style.display = "none";
    });
}


function loadDraftMails() {
  const token = localStorage.getItem("token");
  if (!token) return alert("Bạn chưa đăng nhập.");
  const decoded = jwt_decode(token);
  const maNguoiDung = decoded["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"];

  const mailList = document.getElementById("thuList");
  mailList.innerHTML = "<li>Đang tải...</li>";

  const endpoint = `https://localhost:7085/api/Thu/chua-gui/${maNguoiDung}`;

  fetch(endpoint, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  })
    .then(response => response.json())
    .then(data => {
      const danhSachThu = data.$values || [];
      mailList.innerHTML = "";

      if (Array.isArray(danhSachThu) && danhSachThu.length > 0) {
        danhSachThu.forEach(thu => {
          const li = document.createElement("li");
          li.className = "mail-item draft-item";

          li.innerHTML = `
            <div class="mail-item-content">
              <input type="checkbox" class="mail-checkbox custom-checkbox" onclick="event.stopPropagation()" data-ma-thu="${thu.maThu}">
              <div class="mail-text">
                <div class="mail-title">${thu.tieuDe}</div>
                <div class="mail-body">${thu.noiDung}</div>
              </div>
              <div class="mail-date">${hienThoiGianGui(thu.ngayGui, thu.gioGui)}</div>
            </div>
          `;

          mailList.appendChild(li);

          li.addEventListener("click", () => {
            const nguoiGui = decoded.email;
            const nguoiNhan = (thu.chiTietThu?.$values || []).map(n => n.nguoiNhan?.email || "Không rõ").join(", ") || "Không có";
            const tieuDe = thu.tieuDe || "Không có";
            const noiDung = thu.noiDung || "Không có";
            const ngayGui = new Date(thu.ngayGui).toLocaleDateString();
            const baseUrl = "https://localhost:7085";
            const tapTin = thu.tapTinDinhKem?.$values?.length > 0
              ? thu.tapTinDinhKem.$values.map(f =>
                `<a href="${baseUrl}${f.duongDan}" target="_blank">${f.tenTapTin}</a>`
              ).join(", ")
              : "Không có";

            document.getElementById("popupNguoiGui").textContent = nguoiGui;
            document.getElementById("popupNguoiNhan").textContent = nguoiNhan;
            document.getElementById("popupTieuDe").textContent = tieuDe;
            document.getElementById("popupNoiDung").textContent = noiDung;
            document.getElementById("popupTapTin").innerHTML = tapTin;
            document.getElementById("popupNgayGui").textContent = ngayGui;

            document.getElementById("mailDetailPopup").style.display = "block";
            document.getElementById("mailOverlay").style.display = "block";

            const continueBtn = document.getElementById("continueDraftBtn");
            if (continueBtn) {
              continueBtn.classList.remove("hidden"); // Hiện nút
              originalMail = thu; // Gán để truyền dữ liệu sang soạn thư

              continueBtn.onclick = () => {
                document.getElementById("composePopup").classList.remove("hidden");
                document.getElementById('nguoiNhan').value = (thu.chiTietThu?.$values || []).map(n => n.nguoiNhan?.email || "").join(", ");
                document.getElementById('tieuDe').value = thu.tieuDe || "";
                document.getElementById('noiDung').value = thu.noiDung || "";
                document.getElementById('fileDinhKem').value = ''; // không tự động điền lại file
              };
            }
          });
        });
        // Quản lý checkbox chọn tất cả và xóa
        const checkboxes = document.querySelectorAll(".mail-checkbox");
        const selectAll = document.getElementById("selectAllCheckbox");
        const deleteButton = document.getElementById("deleteButton");

        selectAll.checked = false;
        deleteButton.style.display = "none";

        selectAll.addEventListener("change", () => {
          checkboxes.forEach(cb => cb.checked = selectAll.checked);
          deleteButton.style.display = selectAll.checked ? "inline-block" : "none";
        });

        checkboxes.forEach(cb => {
          cb.addEventListener("change", () => {
            const anyChecked = Array.from(checkboxes).some(c => c.checked);
            deleteButton.style.display = anyChecked ? "inline-block" : "none";
          });
        });

        // Gán vào biến toàn cục để sử dụng lại
        document.getElementById("continueDraftBtn").style.display = "inline-block";
      } else {
        mailList.innerHTML = "<li class='mail-item'>Không có thư nháp.</li>";
      }
    })
    .catch(error => {
      console.error("Lỗi khi tải thư nháp:", error);
      mailList.innerHTML = "<li>Lỗi khi tải thư nháp.</li>";
    });
}


// -------------------------------------------------------soạn thư-------------------------------------------------------------
function openCompose() {
  document.getElementById("composePopup").classList.remove("hidden");
}

async function closeCompose() {
  const tieuDe = document.getElementById("tieuDe").value.trim();
  const noiDung = document.getElementById("noiDung").value.trim();
  const nguoiNhanRaw = document.getElementById("nguoiNhan").value.trim();
  const files = document.getElementById("fileDinhKem").files;

  const hasData =
    tieuDe !== "" ||
    noiDung !== "" ||
    nguoiNhanRaw !== "" ||
    files.length > 0;

  if (hasData) {
    const token = localStorage.getItem("token");
    const decoded = jwt_decode(token);
    const emailNguoiGui = decoded["email"];

    // Lấy mã người gửi
    const userRes = await fetch(`https://localhost:7085/api/TaiKhoan/by-email?email=${encodeURIComponent(emailNguoiGui)}`);
    const user = await userRes.json();
    const maNguoiGui = user.maNguoiDung;

    // Lấy mã người nhận từ danh sách email
    const emailNguoiNhanList = nguoiNhanRaw
      .split(",")
      .map(x => x.trim())
      .filter(x => x.length > 0);

    const maNguoiNhanList = [];
    for (let email of emailNguoiNhanList) {
      try {
        const res = await fetch(`https://localhost:7085/api/TaiKhoan/by-email?email=${encodeURIComponent(email)}`);
        if (res.ok) {
          const data = await res.json();
          maNguoiNhanList.push(data.maNguoiDung);
        }
      } catch (err) {
        console.warn(`Lỗi khi tìm người nhận: ${email}`, err);
      }
    }

    const formData = new FormData();
    formData.append("TieuDe", tieuDe);
    formData.append("NoiDung", noiDung);
    formData.append("MaNguoiGui", maNguoiGui);
    maNguoiNhanList.forEach(ma => formData.append("DanhSachNguoiNhan", ma));
    for (let i = 0; i < files.length; i++) {
      formData.append("TapTinDinhKem", files[i]);
    }

    try {
      await fetch("https://localhost:7085/api/Thu/thu-nhap", {
        method: "POST",
        body: formData
      });
      console.log("Đã lưu thư nháp");
    } catch (err) {
      console.error("Lỗi lưu thư nháp:", err);
    }
  } else {
    console.log("Không có nội dung - đóng khung soạn thư");
  }

  // ✅ Đóng khung soạn thư (bạn thay đoạn này bằng logic thực tế)
  // Đóng popup và reset form
  document.getElementById("composePopup").classList.add("hidden");
  document.getElementById("composeForm").reset();
  document.getElementById("emailSuggestions").innerHTML = "";
}


function minimizeCompose() {
  const popup = document.getElementById("composePopup");
  const minimizeButton = document.getElementById("minimizeButton"); // Lấy nút minimize

  // Kiểm tra trạng thái của cửa sổ để thay đổi kích thước và nội dung nút
  if (popup.style.height === "50px") {
    popup.style.height = "auto"; // Phóng to cửa sổ
    minimizeButton.textContent = "_"; // Thay đổi chữ thành "_"
  } else {
    popup.style.height = "50px"; // Thu nhỏ cửa sổ
    minimizeButton.textContent = "▭"; // Thay đổi chữ thành "□"
  }
}


// Xử lý gửi thư giống phần đã hướng dẫn trước
document.getElementById("composeForm").addEventListener("submit", async function (e) {
  e.preventDefault();
  const token = localStorage.getItem("token");
  const decoded = jwt_decode(token);
  const emailNguoiGui = decoded["email"];

  const tieuDe = document.getElementById("tieuDe").value;
  const noiDung = document.getElementById("noiDung").value;
  const files = document.getElementById("fileDinhKem").files;

  const emailNguoiNhanList = document.getElementById("nguoiNhan").value
    .split(",")
    .map(x => x.trim())
    .filter(x => x.length > 0);

  // Lấy mã người gửi
  const userRes = await fetch(`https://localhost:7085/api/TaiKhoan/by-email?email=${encodeURIComponent(emailNguoiGui)}`);
  const user = await userRes.json();
  const maNguoiGui = user.maNguoiDung;

  // Lấy mã người nhận từ danh sách email
  const maNguoiNhanList = [];

  for (let email of emailNguoiNhanList) {
    try {
      const res = await fetch(`https://localhost:7085/api/TaiKhoan/by-email?email=${encodeURIComponent(email)}`);
      if (res.ok) {
        const data = await res.json();
        maNguoiNhanList.push(data.maNguoiDung);
      } else {
        alert(`Không tìm thấy người nhận với email: ${email}`);
        return;
      }
    } catch (err) {
      alert(`Lỗi khi tìm người nhận với email: ${email}`);
      return;
    }
  }

  // Tạo form data
  const formData = new FormData();
  formData.append("TieuDe", tieuDe);
  formData.append("NoiDung", noiDung);
  formData.append("MaNguoiGui", maNguoiGui);
  maNguoiNhanList.forEach(ma => formData.append("DanhSachNguoiNhan", ma));
  for (let i = 0; i < files.length; i++) {
    formData.append("TapTinDinhKem", files[i]);
  }

  const res = await fetch("https://localhost:7085/api/Thu/gui", {
    method: "POST",
    body: formData
  });

  const responseText = await res.text();
  try {
    const result = JSON.parse(responseText);
    alert(result.message || "Gửi thành công");
    if (composeMode === 'draft' && originalMail && originalMail.maThu) {
      try {
        await fetch(`https://localhost:7085/api/Thu/xoa-thu-db/${originalMail.maThu}`, {
          method: "DELETE"
        });
        console.log("Đã xóa thư nháp cũ sau khi gửi");
      } catch (err) {
        console.warn("Lỗi khi xóa thư nháp sau khi gửi:", err);
      }
    }
  } catch {
    alert(responseText);
  }
  document.getElementById("composePopup").classList.add("hidden");
  document.getElementById("composeForm").reset();
  document.getElementById("emailSuggestions").innerHTML = "";

  composeMode = '';
  originalMail = null;
});

// Hàm gọi API gợi ý email
async function fetchEmailSuggestions() {
  const query = document.getElementById("nguoiNhan").value.trim();
  if (!query) {
    document.getElementById("emailSuggestions").innerHTML = "";
    return;
  }

  try {
    const response = await fetch(`https://localhost:7085/api/TaiKhoan/suggest-email?query=${encodeURIComponent(query)}`);
    const result = await response.json();
    const suggestions = result["$values"] || [];

    // Hiển thị danh sách gợi ý
    const suggestionsBox = document.getElementById("emailSuggestions");
    suggestionsBox.innerHTML = ""; // Xóa nội dung cũ

    suggestions.forEach(email => {
      const suggestionItem = document.createElement("div");
      suggestionItem.textContent = email;
      suggestionItem.onclick = () => selectEmail(email);
      suggestionsBox.appendChild(suggestionItem);
    });
  } catch (error) {
    console.error("Lỗi khi lấy gợi ý email:", error);
  }
}


// Hàm khi người dùng chọn một gợi ý
function selectEmail(email) {
  const inputEmail = document.getElementById("nguoiNhan");
  const parts = inputEmail.value.split(",");
  parts[parts.length - 1] = email; // Thay thế phần cuối cùng đang gõ
  inputEmail.value = parts.join(", ");
  document.getElementById("emailSuggestions").innerHTML = "";
}


let currentlyViewedMail = null;  // Biến toàn cục
let originalMail = null;

function onMailClick(thu, type, decoded) {
  const token = localStorage.getItem("token");
  const maNguoiDung = decoded["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"];

  const isInbox = type === "inbox";

  currentlyViewedMail = thu;  // Cập nhật biến toàn cục
  originalMail = thu;  // Dùng biến này khi cần chuyển tiếp

  if (isInbox && !thu.trangThaiDoc) {
    fetch("https://localhost:7085/api/Thu/cap-nhat-da-doc", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        maThu: thu.maThu,
        maNguoiNhan: maNguoiDung
      })
    })
      .then(res => res.json())
      .then(() => {
        document.querySelector(`[data-ma-thu="${thu.maThu}"]`)?.closest("li")?.classList.remove("unread");
        loadMailbox("inbox"); // để cập nhật lại số thư chưa đọc
      })
      .catch(err => {
        console.error("Lỗi khi cập nhật trạng thái đọc:", err);
      });
  }

  const nguoiGui = isInbox ? thu.nguoiGui?.email || "Không có" : decoded.email;
  const nguoiNhan = isInbox ? decoded.email : thu.danhSachNguoiNhan?.map(n => n.nguoiNhan?.email).join(", ") || "Không có";
  const tieuDe = thu.tieuDe || "Không có";
  const noiDung = thu.noiDung || "Không có";
  const ngayGui = new Date(thu.ngayGui).toLocaleDateString();
  const baseUrl = "https://localhost:7085";
  const tapTin = thu.tapTinDinhKem && thu.tapTinDinhKem.length > 0
    ? thu.tapTinDinhKem.map(f => `<a href="${baseUrl}${f.duongDan}" target="_blank">${f.tenTapTin}</a>`).join(", ")
    : "Không có";

  document.getElementById("popupNguoiGui").textContent = nguoiGui;
  document.getElementById("popupNguoiNhan").textContent = nguoiNhan;
  document.getElementById("popupTieuDe").textContent = tieuDe;
  document.getElementById("popupNoiDung").textContent = noiDung;
  document.getElementById("popupTapTin").innerHTML = tapTin;
  document.getElementById("popupNgayGui").textContent = ngayGui;

  document.getElementById("mailDetailPopup").style.display = "block";
  document.getElementById("mailOverlay").style.display = "block";
  document.getElementById("closeButton").addEventListener("click", closeCompose);


  // Kiểm soát hiển thị nút Trả lời
  if (type === "inbox") {
    document.getElementById("replyBtn").style.display = "inline-block";
  } else {
    document.getElementById("replyBtn").style.display = "none";
  }
}

document.addEventListener('DOMContentLoaded', function () {
  const closeBtn = document.getElementById('closeButton');
  if (closeBtn) {
    closeBtn.addEventListener('click', closeCompose);
  }
  const forwardBtn = document.getElementById('forwardBtn');
  if (forwardBtn) {
    forwardBtn.addEventListener('click', () => {
      document.getElementById("composePopup").classList.remove("hidden");
      // Xử lý chuyển tiếp thư
      console.log("Đã nhấn nút chuyển tiếp");
      composeMode = 'forward';
      document.getElementById('nguoiNhan').value = '';
      document.getElementById('tieuDe').value = 'FWD: ' + document.getElementById('popupTieuDe').textContent;
      document.getElementById('noiDung').value = document.getElementById('popupNoiDung').textContent;
      originalMail = currentlyViewedMail; // đảm bảo bạn gán biến này khi click xem chi tiết thư
    });
  }
  const replyBtn = document.getElementById('replyBtn');
  if (replyBtn) {
    replyBtn.addEventListener('click', () => {
      document.getElementById("composePopup").classList.remove("hidden");
      if (!originalMail)
        return;

      composeMode = 'reply';
      document.getElementById('nguoiNhan').value = originalMail.nguoiGui?.email || '';
      document.getElementById('tieuDe').value = '[RE] ' + originalMail.tieuDe;
      document.getElementById('noiDung').value = '\n\n----- Nội dung gốc -----\n' + originalMail.noiDung;
      document.getElementById('fileDinhKem').value = '';
    });
  }

  const continueDraftBtn = document.getElementById('continueDraftBtn');
  if (continueDraftBtn) {
    continueDraftBtn.addEventListener('click', () => {
      if (!originalMail) return;

      document.getElementById("composePopup").classList.remove("hidden");

      // Ẩn popup chi tiết, mở compose
      document.getElementById("mailDetailPopup").style.display = "none";
      document.getElementById("mailOverlay").style.display = "none";

      composeMode = 'draft';
    });
  }

});
//-------------------------ĐỀ XUẤT CÔNG VIÊC-----------------------------------------------------
let taiKhoanList = [];
async function openDeXuatPopup() {
  await loadDanhSachTaiKhoan();
  document.getElementById("deXuatPopup").style.display = "block";
  document.getElementById('deXuatHoSoPopup').style.display = 'none';
  document.getElementById('proposalPanel').style.display = 'none';
  document.getElementById('userInfo').style.display = 'none';
}

function closeDeXuatPopup() {
  document.getElementById("deXuatPopup").style.display = "none";
  document.getElementById("proposalPanel").style.display = "block";
  document.getElementById('userInfo').style.display = 'none';
  document.querySelector("main").style.display = "none";
  document.getElementById("thuContainer").style.display = "none";
}

async function loadDanhSachTaiKhoan() {
  const res = await fetch("https://localhost:7085/api/NguoiDung/danh-sach");
  const data = await res.json();
  taiKhoanList = data.$values;

  const truongNhomSelect = document.getElementById("truongNhom");
  truongNhomSelect.innerHTML = taiKhoanList.map(t => `<option>${t.hoTen}</option>`).join("");

  const thanhVienSelects = document.querySelectorAll(".thanhVienSelect");
  thanhVienSelects.forEach(s => {
    s.innerHTML = taiKhoanList.map(t => `<option>${t.hoTen}</option>`).join("");
  });
}

async function layMaNguoiDung(hoTen) {
  const res = await fetch(`https://localhost:7085/api/TaiKhoan/lay-ma-nguoi-dung?hoTen=${encodeURIComponent(hoTen)}`);
  const data = await res.json();
  return data.maNguoiDung;
}


function addThanhVien() {
  const container = document.getElementById("thanhVienContainer");
  const row = document.createElement("div");
  row.className = "thanhVienRow";
  row.innerHTML = `
    <select class="thanhVienSelect">${taiKhoanList.map(t => `<option>${t.hoTen}</option>`).join("")}</select>
    <button type="button" onclick="removeThanhVien(this)">➖</button>
  `;
  container.appendChild(row);
}

function removeThanhVien(btn) {
  btn.parentElement.remove();
}
document.addEventListener("DOMContentLoaded", function () {


  document.getElementById("deXuatForm").addEventListener("submit", async function (e) {
    e.preventDefault();
    if (!confirm("Bạn có chắc chắn muốn gửi đề xuất công việc này?")) return;

    const token = localStorage.getItem("token");
    const decoded = jwt_decode(token);
    const nguoiGui = decoded["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"];

    const tieuDe = document.getElementById("tieuDeDeXuat").value;
    const noiDung = document.getElementById("noiDungDeXuat").value;

    const cap = document.getElementById("cap").value;

    const truongNhomTen = document.getElementById("truongNhom").value;
    const truongNhom = await layMaNguoiDung(truongNhomTen);

    const thanhVienTenArr = Array.from(document.querySelectorAll(".thanhVienSelect")).map(s => s.value);
    const thanhVienNhom = await Promise.all(thanhVienTenArr.map(ten => layMaNguoiDung(ten)));

    const data = { tieuDe, noiDung, cap, nguoiGui, truongNhom, thanhVienNhom };

    await fetch("https://localhost:7085/api/DeXuatCongViec/tao", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(data)
    });

    alert("Đã gửi đề xuất thành công!");
    document.getElementById("deXuatForm").reset();
    closeDeXuatPopup();
    loadJobProposals("tat-ca");
  });

  // Gắn mở popup với sự kiện click menu
  document.getElementById("deXuatCongViec").addEventListener("click", openDeXuatPopup);

});

//----------------------------------ĐỀ XUẤT HỒ SƠ--------------------------------------------------------------------------------
function openDeXuatHoSoPopup() {
  document.getElementById("deXuatHoSoPopup").style.display = "block";
  document.getElementById("deXuatPopup").style.display = "none";
  document.getElementById('proposalPanel').style.display = 'none';
  document.getElementById('userInfo').style.display = 'none';
}

function closeDeXuatHoSoPopup() {
  document.getElementById("deXuatHoSoPopup").style.display = "none";
  document.getElementById("proposalPanel").style.display = "block";
  document.getElementById('userInfo').style.display = 'none';
  document.querySelector("main").style.display = "none";
  document.getElementById("thuContainer").style.display = "none";
}

document.addEventListener("DOMContentLoaded", function () {

  document.getElementById("deXuatHoSoForm").addEventListener("submit", async function (e) {
    e.preventDefault();

    if (!confirm("Bạn có chắc chắn muốn gửi hồ sơ này không?")) return;

    const token = localStorage.getItem("token");
    const decoded = jwt_decode(token);
    const nguoiGui = decoded["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"];

    const formData = new FormData();
    formData.append("TieuDe", document.getElementById("tieuDeHoSo").value);
    formData.append("NoiDung", document.getElementById("noiDungHoSo").value);
    formData.append("Cap", document.getElementById("capHoSo").value);
    formData.append("NguoiGui", nguoiGui);

    const files = document.getElementById("tapTinHoSo").files;
    for (let i = 0; i < files.length; i++) {
      formData.append("TapTinDinhKem", files[i]); // thêm tất cả file
    }

    try {
      const response = await fetch("https://localhost:7085/api/DeXuatHoSo/tao", {
        method: "POST",
        body: formData
      });

      if (response.ok) {
        alert("Đã gửi hồ sơ thành công!");
        closeDeXuatHoSoPopup();
        loadProfileProposals("tat-ca");
      } else {
        const error = await response.text();
        alert("Lỗi gửi hồ sơ: " + error);
      }
    } catch (err) {
      console.error(err);
      alert("Đã xảy ra lỗi khi gửi.");
    }
  });

  document.getElementById("tapTinHoSo").addEventListener("change", function () {
    const fileList = Array.from(this.files).map(f => f.name).join(", ");
    document.getElementById("fileNameHint").textContent = fileList || "Chưa chọn file";
  });

  document.getElementById("taoHoSo").addEventListener("click", openDeXuatHoSoPopup);
})
//-------------------------XEM DANH SÁCH ĐỀ XUẤT--------------------------------------------------------------------------------------
const userNameCache = {};

async function getUserNameById(userId) {
  if (!userId) return "Không có";
  if (userNameCache[userId]) return userNameCache[userId];

  try {
    const response = await fetch(`https://localhost:7085/api/TaiKhoan/lay-thong-tin/${userId}`);
    if (!response.ok) throw new Error("Lỗi khi lấy thông tin người dùng");
    const data = await response.json();
    const name = data.hoTen || "Không có tên";
    userNameCache[userId] = name;  // Lưu vào cache
    return name;
  } catch (error) {
    console.error(error);
    return "Lỗi tải tên";
  }
}

const token = localStorage.getItem("token");
const decoded = jwt_decode(token);
const USER_ID = decoded["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"];

document.getElementById("btnShowProposals").addEventListener("click", function () {
  document.querySelector("main").style.display = "none";
  document.getElementById("proposalPanel").style.display = "block";
  document.getElementById('approvalPanel').style.display = 'none';
  document.getElementById("thuContainer").style.display = "none";
  loadJobProposals("tat-ca"); // Mặc định tab công việc, tất cả
});

function openTab(evt, tabId) {
  // Ẩn tất cả tab content
  document.querySelectorAll(".tabcontent").forEach(tab => tab.style.display = "none");
  // Xoá active cũ
  document.querySelectorAll(".tablinks").forEach(btn => btn.classList.remove("active"));

  // Hiện tab mới
  document.getElementById(tabId).style.display = "block";
  evt.currentTarget.classList.add("active");

  // Nếu là tab hồ sơ, có thể gọi load tương ứng
  if (tabId === "tabProfiles") {
    loadProfileProposals(document.getElementById("profileStatusFilter").value);
  }
}


let jobProposalItems = []; // lưu tạm các đề xuất để dùng khi nhấn xem chi tiết

function loadJobProposals(status) {
  const mapping = {
    "tat-ca": `https://localhost:7085/api/DeXuatCongViec/nguoi-gui/${USER_ID}`,
    "cho-duyet": `https://localhost:7085/api/DeXuatCongViec/theo-nguoi-gui/cho-duyet/${USER_ID}`,
    "da-duyet": `https://localhost:7085/api/DeXuatCongViec/theo-nguoi-gui/da-duyet/${USER_ID}`,
    "tu-choi": `https://localhost:7085/api/DeXuatCongViec/theo-nguoi-gui/tu-choi/${USER_ID}`
  };

  fetch(mapping[status])
    .then(res => res.json())
    .then(data => {
      const list = data["$values"];
      jobProposalItems = list; // lưu để sử dụng sau

      if (!list.length) {
        document.getElementById("jobProposalList").innerHTML = "Không có dữ liệu.";
        return;
      }

      const rows = list.map((item, idx) => {
        const trangThaiCode = item.chiTietDeXuatCongViec?.$values?.[0]?.trangThaiDuyet;
        const lyDo = item.chiTietDeXuatCongViec?.$values?.[0]?.lyDo || "";
        const editBtn = trangThaiCode === 2
          ? `<button onclick="editJobProposal(${idx})">Chỉnh sửa</button>`
          : '';

        return `
          <tr>
            <td>${idx + 1}</td>
            <td>${item.maDeXuatCongViec}</td>
            <td>${item.tieuDe}</td>
            <td>${item.ngayGui ? new Date(item.ngayGui).toLocaleDateString('vi-VN') : ''}</td>
            <td><button onclick='showJobDetailByIndex(${idx})'>Xem chi tiết</button></td>
            <td><span class="trang-thai ${getTrangThaiClass(trangThaiCode)}">${getTrangThaiText(trangThaiCode)}</span></td>
            <td>${lyDo}</td>
            <td>${editBtn}</td>
          </tr>
        `;
      }).join("");

      document.getElementById("jobProposalList").innerHTML = `
        <table class="proposal-table">
          <thead>
            <tr><th>STT</th><th>Mã</th><th>Tiêu đề</th><th>Ngày gửi</th><th>Chi tiết</th><th>Trạng thái</th><th>Lý do</th></tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      `;
    });
}

function getTrangThaiText(code) {
  switch (code) {
    case 1: return "Đã duyệt";
    case 0: return "Chờ duyệt";
    case 2: return "Từ chối";
    default: return "Không rõ";
  }
}

function getTrangThaiClass(code) {
  switch (code) {
    case 1: return "da-duyet";
    case 0: return "cho-duyet";
    case 2: return "tu-choi";
    default: return "khong-ro";
  }
}


// Hàm dùng index để tránh lỗi khi truyền object trực tiếp
function showJobDetailByIndex(index) {
  console.log("Index được chọn:", index);
  console.log("Dữ liệu:", jobProposalItems[index]);
  showJobDetail(jobProposalItems[index]);
}


async function showJobDetail(item) {
  const nguoiGuiId = item.nguoiGui;
  const nhom = item.nhomThucHien?.$values?.[0];
  const truongNhomId = nhom?.truongNhom || "Không có";
  const thanhVienIds = nhom?.chiTietNhomThucHien?.$values?.map(tv => tv.thanhVienNhom) || [];

  const chiTiet = item.chiTietDeXuatCongViec?.$values?.[0];
  const trangThai = getTrangThaiText(chiTiet?.trangThaiDuyet);

  const [nguoiGuiName, truongNhomName, thanhVienNames] = await Promise.all([
    getUserNameById(nguoiGuiId),
    getUserNameById(truongNhomId),
    Promise.all(thanhVienIds.map(id => getUserNameById(id)))
  ]);

  const thanhVienList = thanhVienNames.length ? thanhVienNames.join(", ") : "Không có";


  document.getElementById("modalDetailContent").innerHTML = `
    <h3>${item.tieuDe}</h3>
    <p><strong>Nội dung:</strong> ${item.noiDung}</p>
    <p><strong>Ngày gửi:</strong> ${item.ngayGui ? new Date(item.ngayGui).toLocaleDateString('vi-VN') : ''}</p>
    <p><strong>Người gửi:</strong> ${nguoiGuiName}</p>
    <p><strong>Trưởng nhóm:</strong> ${truongNhomName}</p>
    <p><strong>Thành viên nhóm:</strong> ${thanhVienList}</p>
    <p><strong>Trạng thái:</strong> ${trangThai}</p>
  `;

  const modal = document.getElementById("detailModal");
  modal.classList.remove("hidden");
  modal.style.display = "block";
}

function closeModal() {
  const modal = document.getElementById("detailModal");
  modal.classList.add("hidden");
  modal.style.display = "none";
}




function loadProfileProposals(status) {
  const mapping = {
    "tat-ca": `https://localhost:7085/api/DeXuatHoSo/nguoi-gui/${USER_ID}`,
    "cho-duyet": `https://localhost:7085/api/DeXuatHoSo/hoso/theo-nguoi-gui/cho-duyet/${USER_ID}`,
    "da-duyet": `https://localhost:7085/api/DeXuatHoSo/hoso/theo-nguoi-gui/da-duyet/${USER_ID}`,
    "tu-choi": `https://localhost:7085/api/DeXuatHoSo/hoso/theo-nguoi-gui/tu-choi/${USER_ID}`
  };

  fetch(mapping[status])
    .then(res => res.json())
    .then(data => {
      const list = data["$values"];
      if (!list.length) {
        document.getElementById("profileProposalList").innerHTML = "Không có dữ liệu.";
        return;
      }

      const rows = list.map((item, idx) => {
        const trangThaiCode = item.chiTietDeXuatHoSo?.$values?.[0]?.trangThaiDuyet;
        const lyDo = item.chiTietDeXuatHoSo?.$values?.[0]?.lyDo || "";
        const editBtn = trangThaiCode === 2
          ? `<button onclick='editProfileProposal(${JSON.stringify(item)})'>Chỉnh sửa</button>`
          : '';

        return `
          <tr>
            <td>${idx + 1}</td>
            <td>${item.maDeXuatHoSo}</td>
            <td>${item.tieuDe}</td>
            <td>${item.ngayGui?.split("T")[0]}</td>
            <td><button onclick='showProfileDetail(${JSON.stringify(item)})'>Xem chi tiết</button></td>
            <td><span class="trang-thai ${getTrangThaiClass(trangThaiCode)}">${getTrangThaiText(trangThaiCode)}</span></td>
            <td>${lyDo}</td>
            <td>${editBtn}</td>
          </tr>
        `;
      }).join("");
      document.getElementById("profileProposalList").innerHTML = `
        <table class="proposal-table">
          <thead>
            <tr><th>STT</th><th>Mã</th><th>Tiêu đề</th><th>Ngày gửi</th><th>Chi tiết</th><th>Trạng thái</th><th>Lý do</th></tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      `;
    });
}

async function showProfileDetail(item) {
  const chiTiet = item.chiTietDeXuatHoSo?.$values?.[0];
  const trangThai = getTrangThaiText(chiTiet?.trangThaiDuyet);
  const baseUrl = "https://localhost:7085"

  let fileHoSo = "Không có";
  if (item.hoSoDinhKems?.$values?.length) {
    const hoSo = item.hoSoDinhKems.$values[0];
    fileHoSo = `<a href="${baseUrl}${hoSo.duongDan}" target="_blank">${hoSo.tenTapTin}</a>`;
  }

  const nguoiGuiName = await getUserNameById(item.nguoiGui);

  document.getElementById("modalDetailContent").innerHTML = `
    <h3>${item.tieuDe}</h3>
    <p><strong>Nội dung:</strong> ${item.noiDung}</p>
    <p><strong>Ngày gửi:</strong> ${item.ngayGui?.split("T")[0]}</p>
    <p><strong>Người gửi:</strong> ${nguoiGuiName}</p>
    <p><strong>Trạng thái:</strong> ${trangThai}</p>
    <p><strong>Hồ sơ đính kèm:</strong> ${fileHoSo}</p>
  `;
  const modal = document.getElementById("detailModal");
  modal.classList.remove("hidden");
  modal.style.display = "block";
}

async function editJobProposal(index) {
  const item = jobProposalItems[index];

  // Mở popup tạo mới và tải danh sách tài khoản
  await openDeXuatPopup();

  // Gán lại tiêu đề, nội dung, cấp
  document.getElementById("tieuDeDeXuat").value = item.tieuDe || "";
  document.getElementById("noiDungDeXuat").value = item.noiDung || "";
  document.getElementById("cap").value = item.cap || "Khoa";

  const nhom = item.nhomThucHien?.$values?.[0];
  const truongNhomId = nhom?.truongNhom;
  const chiTietThanhVien = nhom?.chiTietNhomThucHien?.$values || [];

  // Gán trưởng nhóm bằng tên (dựa theo ID)
  const truongNhom = taiKhoanList.find(u => u.maNguoiDung === truongNhomId);
  if (truongNhom) {
    document.getElementById("truongNhom").value = truongNhom.hoTen;
  }

  // Reset và gán lại danh sách thành viên
  const tvContainer = document.getElementById("thanhVienContainer");
  tvContainer.innerHTML = "";
  chiTietThanhVien.forEach(tv => {
    const tvInfo = taiKhoanList.find(u => u.maNguoiDung === tv.thanhVienNhom);
    if (tvInfo) {
      const row = document.createElement("div");
      row.className = "thanhVienRow";
      row.innerHTML = `
        <select class="thanhVienSelect">
          ${taiKhoanList.map(t => `
            <option value="${t.hoTen}" ${t.maNguoiDung === tv.thanhVienNhom ? "selected" : ""}>${t.hoTen}</option>
          `).join("")}
        </select>
        <button type="button" onclick="removeThanhVien(this)" class="remove-btn">➖</button>
      `;
      tvContainer.appendChild(row);
    }
  });

  // Đổi nút gửi
  document.querySelector("#deXuatForm .submit-btn").textContent = "Gửi lại đề xuất";
}


function editProfileProposal(item) {
  openDeXuatHoSoPopup();

  document.getElementById("tieuDeHoSo").value = item.tieuDe || "";
  document.getElementById("noiDungHoSo").value = item.noiDung || "";
  document.getElementById("capHoSo").value = item.cap || "Khoa";

  // Không thể gán lại file input, nên hiển thị tên file cũ nếu có
  const fileHintId = "fileNameHint";
  let hint = document.getElementById(fileHintId);
  const fileCu = item.hoSoDinhKems?.$values?.[0];

  if (fileCu) {
    if (!hint) {
      hint = document.createElement("p");
      hint.id = fileHintId;
      hint.style.fontStyle = "italic";
      document.getElementById("tapTinHoSo").insertAdjacentElement("afterend", hint);
    }
    hint.textContent = `File cũ: ${fileCu.tenTapTin}`;
  } else if (hint) {
    hint.remove(); // Xoá nếu không có file cũ
  }

  // Đổi nút gửi
  document.querySelector("#deXuatHoSoForm .submit-btn").textContent = "Gửi lại hồ sơ";
}



document.addEventListener("DOMContentLoaded", function () {
  document.getElementById("jobStatusFilter").addEventListener("change", function () {
    loadJobProposals(this.value);
  });

  document.getElementById("profileStatusFilter").addEventListener("change", function () {
    loadProfileProposals(this.value);
  });


})

//----------------------------------------DUYỆT ĐỀ XUẤT-------------------------------------------------------------------

document.addEventListener('DOMContentLoaded', () => {
  const token = localStorage.getItem('token');
  let tenBoMon = '';
  let currentApprovalTab = 'approvalJobs';

  // Initialize application
  async function initialize() {
    if (token) {
      try {
        const decoded = jwt_decode(token);
        const maBoMon = decoded.mabomon;
        const response = await fetch(`https://localhost:7085/api/BoMon/lay-thong-tin/${maBoMon}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        tenBoMon = data.tenBoMon;
        setupEventListeners();
      } catch (error) {
        console.error('Error decoding token or fetching department:', error);
      }
    }
  }


  function showApprovalPanel(e) {
    e.preventDefault();
    document.querySelector("main").style.display = "none";
    document.getElementById('approvalPanel').style.display = 'block';
    document.getElementById('thuContainer').style.display = 'none';
    document.getElementById('userInfo').style.display = 'none';
    document.getElementById('proposalPanel').style.display = 'none';
    document.getElementById("thuContainer").style.display = "none";


    // Mặc định tải tab đầu tiên với bộ lọc hiện tại
    const filter = document.getElementById('jobApprovalFilter').value;

    loadApprovalData(filter, 'approvalJobs');
  }

  // Tab switching for approval
  window.openApprovalTab = function (event, tabName) {
    document.querySelectorAll('.tabcontent').forEach(tab => tab.style.display = 'none');
    document.querySelectorAll('.tablinks').forEach(btn => btn.classList.remove('active'));
    document.getElementById(tabName).style.display = 'block';
    event.currentTarget.classList.add('active');
    currentApprovalTab = tabName;
    const filter = document.getElementById(`${tabName === 'approvalJobs' ? 'jobApprovalFilter' : 'profileApprovalFilter'}`).value;
    loadApprovalData(filter, tabName);
  }

  // Load approval data
  async function loadApprovalData(filter, tabName) {
    const tableBody = document.getElementById(
      tabName === 'approvalJobs' ? 'jobApprovalBody' : 'profileApprovalBody'
    );
    tableBody.innerHTML = '<tr><td colspan="7">Đang tải...</td></tr>';

    let url;
    const filterMapping = {
      "tat-ca": "tat-ca",         // dùng riêng
      "cho-duyet": "chua-duyet",  // map đúng tên controller
      "da-duyet": "da-duyet",
      "tu-choi": "tu-choi"
    };



    if (tabName === 'approvalJobs') {
      if (filter === 'tat-ca') {
        url = `https://localhost:7085/api/DeXuatCongViec/cap/${encodeURIComponent(tenBoMon)}`;
      } else {
        url = `https://localhost:7085/api/DeXuatCongViec/trang-thai/${filterMapping[filter]}?cap=${encodeURIComponent(tenBoMon)}`;
      }
    } else {
      if (filter === 'tat-ca') {
        url = `https://localhost:7085/api/DeXuatHoSo/cap/${encodeURIComponent(tenBoMon)}`;
      } else {
        url = `https://localhost:7085/api/DeXuatHoSo/trang-thai/${filterMapping[filter]}?cap=${encodeURIComponent(tenBoMon)}`;
      }
    }

    try {
      const response = await fetch(url, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      const proposals = data.$values || [];
      console.log(proposals)
      renderApprovalTable(proposals, tabName);
    } catch (error) {
      console.error('Error fetching proposals:', error);
      tableBody.innerHTML = '<tr><td colspan="7">Lỗi khi tải dữ liệu</td></tr>';
    }
  }


  // Render approval table
  async function renderApprovalTable(proposals, tabName) {
    const isJob = tabName === 'approvalJobs';
    const tableBody = document.getElementById(isJob ? 'jobApprovalBody' : 'profileApprovalBody');
    tableBody.innerHTML = '';

    for (let index = 0; index < proposals.length; index++) {
      const proposal = proposals[index];
      const maDeXuat = isJob ? proposal.maDeXuatCongViec : proposal.maDeXuatHoSo;
      const tieuDe = proposal.tieuDe;
      const cap = proposal.cap;
      const ngayGui = new Date(proposal.ngayGui).toLocaleDateString('vi-VN');
      const nguoiGui = await getUserNameById(proposal.nguoiGui);  // ✅ await here
      const trangThai = isJob
        ? proposal.chiTietDeXuatCongViec?.$values[0]?.trangThaiDuyet
        : proposal.chiTietDeXuatHoSo?.$values[0]?.trangThaiDuyet;

      let actionCellHtml;
      if (trangThai === 1) {
        actionCellHtml = '<td class="status-cell"><span class="status-approved">Đã duyệt</span></td>';
      } else if (trangThai === 2) {
        actionCellHtml = '<td class="status-cell"><span class="status-rejected">Đã từ chối</span></td>';
      } else {
        actionCellHtml = `
        <td>
          <button class="approve-btn" onclick="confirmAction('${maDeXuat}', 1, ${isJob})">Duyệt</button>
          <button class="reject-btn" onclick="confirmAction('${maDeXuat}', 2, ${isJob})">Từ chối</button>
        </td>
      `;
      }

      const row = document.createElement('tr');
      row.innerHTML = `
      <td>${index + 1}</td>
      <td>${maDeXuat}</td>
      <td>${tieuDe}</td>
      <td>${cap}</td>
      <td>${ngayGui}</td>
      <td>${nguoiGui}</td>
      <td><button class="detail-btn" onclick="showApprovalDetail('${maDeXuat}', ${isJob})">Xem chi tiết</button></td>
      ${actionCellHtml}
    `;
      tableBody.appendChild(row);
    }
  }



  // Show approval detail
  window.showApprovalDetail = async function (maDeXuat, isJob) {
    const modal = document.getElementById('approvalDetailModal');
    const content = document.getElementById('approvalDetailContent');
    content.innerHTML = 'Đang tải...';
    modal.style.display = 'block';
    const baseUrl = "https://localhost:7085";

    try {
      const url = isJob
        ? `https://localhost:7085/api/DeXuatCongViec/cap/${encodeURIComponent(tenBoMon)}`
        : `https://localhost:7085/api/DeXuatHoSo/cap/${encodeURIComponent(tenBoMon)}`;
      const response = await fetch(url, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();

      const proposals = data.$values || [];
      const proposal = proposals.find(p =>
        isJob ? p.maDeXuatCongViec === maDeXuat : p.maDeXuatHoSo === maDeXuat
      );

      if (!proposal) {
        content.innerHTML = 'Không tìm thấy đề xuất';
        return;
      }

      if (isJob) {
        const nhomThucHien = proposal.nhomThucHien?.$values || [];

        const nhomHtmls = await Promise.all(nhomThucHien.map(async (nhom) => {
          const truongNhomName = await getUserNameById(nhom.truongNhom);

          const thanhVienIds = nhom.chiTietNhomThucHien?.$values?.map(tv => tv.thanhVienNhom) || [];
          const thanhVienNames = await Promise.all(thanhVienIds.map(id => getUserNameById(id)));
          const thanhVienList = thanhVienNames.length ? thanhVienNames.join(", ") : "Không có";

          return `
          <li>
            Trưởng nhóm: ${truongNhomName}<br>
            Thành viên: ${thanhVienList}
          </li>
        `;
        }));
        // Hiển thị chi tiết đề xuất công việc
        content.innerHTML = `
          <h3>Chi tiết đề xuất công việc</h3>
          <table class="detail-table">
            <tr><th>Mã đề xuất:</th><td>${proposal.maDeXuatCongViec}</td></tr>
            <tr><th>Tiêu đề:</th><td>${proposal.tieuDe}</td></tr>
            <tr><th>Nội dung:</th><td>${proposal.noiDung}</td></tr>
            <tr><th>Cấp:</th><td>${proposal.cap}</td></tr>
            <tr><th>Ngày gửi:</th><td>${new Date(proposal.ngayGui).toLocaleDateString('vi-VN')}</td></tr>
            <tr><th>Giờ gửi:</th><td>${proposal.gioGui ? proposal.gioGui.split('.')[0] : ''}</td></tr>
            <tr><th>Nhóm thực hiện:</th>
              <td>
                <ul>
                  ${nhomHtmls.join('')}
                </ul>
              </td>
            </tr>
          </table>
        `;
      } else {
        // Hiển thị chi tiết đề xuất hồ sơ
        content.innerHTML = `
          <h3>Chi tiết đề xuất hồ sơ</h3>
          <table class="detail-table">
            <tr><th>Mã đề xuất:</th><td>${proposal.maDeXuatHoSo}</td></tr>
            <tr><th>Tiêu đề:</th><td>${proposal.tieuDe}</td></tr>
            <tr><th>Nội dung:</th><td>${proposal.noiDung}</td></tr>
            <tr><th>Cấp:</th><td>${proposal.cap}</td></tr>
            <tr><th>Ngày gửi:</th><td>${new Date(proposal.ngayGui).toLocaleDateString('vi-VN')}</td></tr>
            <tr><th>Giờ gửi:</th><td>${proposal.gioGui ? proposal.gioGui.split('.')[0] : ''}</td></tr>
            <tr><th>File đính kèm:</th>
              <td>
                <ul>
                  ${proposal.hoSoDinhKems?.$values.map(file => `
                    <li><a href="${baseUrl}${file.duongDan}" target="_blank">${file.tenTapTin}</a></li>
                  `).join('')}
                </ul>
              </td>
            </tr>
          </table>
        `;
      }
    } catch (error) {
      console.error('Error fetching detail:', error);
      content.innerHTML = 'Lỗi khi tải chi tiết';
    }
  };

  // Confirm approval/rejection
  window.confirmAction = function (maDeXuat, trangThai, isJob) {
    if (trangThai === 1) {
      // Approval
      if (confirm("Bạn có chắc chắn muốn duyệt đề xuất này không?")) {
        const lyDo = "Đề xuất đã được thông qua";
        submitAction(maDeXuat, trangThai, lyDo, isJob);
      }
    } else {
      // Rejection
      const lyDo = prompt("Vui lòng nhập lý do từ chối đề xuất:");
      if (lyDo && lyDo.trim() !== "") {
        submitAction(maDeXuat, trangThai, lyDo.trim(), isJob);
      } else {
        alert("Bạn phải nhập lý do từ chối.");
      }
    }
  };


  // Submit approval/rejection
  async function submitAction(maDeXuat, trangThai, lyDo, isJob) {
    const url = isJob
      ? 'https://localhost:7085/api/DeXuatCongViec/duyet'
      : 'https://localhost:7085/api/DeXuatHoSo/duyet';

    try {
      const response = await fetch(url, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ maDeXuat, trangThai, lyDo })
      });

      if (response.ok) {
        alert(`${trangThai === 1 ? 'Duyệt' : 'Từ chối'} thành công!`);
        const filterSelect = document.getElementById(currentApprovalTab === 'approvalJobs' ? 'jobApprovalFilter' : 'profileApprovalFilter');
        loadApprovalData(filterSelect.value, currentApprovalTab);
      } else {
        alert('Lỗi khi thực hiện hành động');
      }
    } catch (error) {
      console.error('Error submitting action:', error);
      alert('Lỗi khi thực hiện hành động');
    }
  }


  // Close approval modal
  window.closeApprovalModal = function () {
    document.getElementById('approvalDetailModal').style.display = 'none';
  }

  function setupEventListeners() {
    document.getElementById('duyetDeXuat').addEventListener('click', showApprovalPanel);

    document.getElementById('jobApprovalFilter').addEventListener('change', function () {
      loadApprovalData(this.value, 'approvalJobs');
    });

    document.getElementById('profileApprovalFilter').addEventListener('change', function () {
      loadApprovalData(this.value, 'approvalProfiles');
    });
  }
  initialize();
})



/* Logic hiển thị container */
function showTaskManagement() {
  const main = document.querySelector("main");
  const thuContainer = document.getElementById("thuContainer");
  const composeButton = document.getElementById("composeButton");
  const approvalPanel = document.getElementById("approvalPanel");
  const taskManagementContainer = document.getElementById("taskManagementContainer");
  const taskAssignmentContainer = document.getElementById("taskAssignmentContainer");

  if (main) main.style.display = "none";
  if (thuContainer) thuContainer.style.display = "none";
  if (composeButton) composeButton.style.display = "none";
  if (approvalPanel) approvalPanel.style.display = "none";
  if (taskManagementContainer) {
    taskManagementContainer.style.display = "block";
  } else {
    console.error('Không tìm thấy phần tử taskManagementContainer.');
    return;
  }
  if (taskAssignmentContainer) taskAssignmentContainer.style.display = "none";
  if (typeof TaskManagement?.init === 'function') {
    TaskManagement.init();
  } else {
    console.error('TaskManagement.init không được định nghĩa.');
  }
}

function showTaskAssignment() {
  const main = document.querySelector("main");
  const thuContainer = document.getElementById("thuContainer");
  const composeButton = document.getElementById("composeButton");
  const approvalPanel = document.getElementById("approvalPanel");
  const taskManagementContainer = document.getElementById("taskManagementContainer");
  const taskAssignmentContainer = document.getElementById("taskAssignmentContainer");

  if (main) main.style.display = "none";
  if (thuContainer) thuContainer.style.display = "none";
  if (composeButton) composeButton.style.display = "none";
  if (approvalPanel) approvalPanel.style.display = "none";
  if (taskManagementContainer) taskManagementContainer.style.display = "none";
  if (taskAssignmentContainer) {
    taskAssignmentContainer.style.display = "block";
  } else {
    console.error('Không tìm thấy phần tử taskAssignmentContainer.');
    return;
  }
  if (typeof TaskAssignment?.init === 'function') {
    TaskAssignment.init();
  } else {
    console.error('TaskAssignment.init không được định nghĩa.');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const quanLyCongViec = document.getElementById('quanLyCongViec');
  if (quanLyCongViec) {
    quanLyCongViec.addEventListener('click', (e) => {
      e.preventDefault();
      showTaskManagement();
    });
  } else {
    console.warn('Không tìm thấy phần tử quanLyCongViec.');
  }

  const phanCongCongViec = document.getElementById('phanCongCongViec');
  if (phanCongCongViec) {
    phanCongCongViec.addEventListener('click', (e) => {
      e.preventDefault();
      showTaskAssignment();
    });
  } else {
    console.warn('Không tìm thấy phần tử phanCongCongViec.');
  }
});

/* Hàm hỗ trợ chung */
function toggleModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.toggle('active');
  } else {
    console.warn(`Không tìm thấy modal với ID: ${modalId}.`);
  }
}

//------------------THÔNG BÁO HÀNH CHÍNH------------------------
document.addEventListener('DOMContentLoaded', function () {
  const baseUrl = "https://localhost:7085";
  const pageSize = 10;

  // Sự kiện click mở danh sách thông báo
  document.getElementById('thongBaoHanhChinhLink').addEventListener('click', function (e) {
    e.preventDefault();

    // Ẩn các phần khác
    document.querySelector('main').style.display = 'none';
    document.getElementById("deXuatHoSoPopup").style.display = "none";
    document.getElementById("proposalPanel").style.display = "none";
    document.getElementById('userInfo').style.display = 'none';
    document.querySelector("main").style.display = "none";
    document.getElementById("thuContainer").style.display = "none";

    // Hiện phần thông báo hành chính
    document.getElementById('thongBaoHanhChinhContainer').style.display = 'block';

    // Gọi lần đầu với page = 1
    const selectedLoai = document.getElementById('loaiThongBaoSelect').value;
    loadThongBao(1, selectedLoai);
  });

  document.getElementById('loaiThongBaoSelect').addEventListener('change', function () {
    const selectedLoai = this.value;
    loadThongBao(1, selectedLoai);
  });

  // Hàm load thông báo theo trang
  function loadThongBao(page, selectedLoai = 'tat-ca') {
    const tbody = document.getElementById('thongBaoTableBody');
    tbody.innerHTML = '';

    fetch(`${baseUrl}/api/ThongBaoHanhChinh/${selectedLoai}?page=${page}&pageSize=${pageSize}`)
      .then(response => {
        if (!response.ok) throw new Error('Network response was not ok');
        return response.json();
      })
      .then(data => {
        const items = data.items.$values || [];
        const totalPages = data.totalPages;
        const currentPage = data.page;

        if (items.length === 0) {
          const row = tbody.insertRow();
          const cell = row.insertCell();
          cell.colSpan = 6;
          cell.textContent = 'Không có thông báo hành chính.';
        } else {
          items.forEach((item, index) => {
            const row = tbody.insertRow();

            // STT
            row.insertCell().textContent = (page - 1) * pageSize + index + 1;

            // Tiêu đề
            row.insertCell().textContent = item.tieuDe;

            // File đính kèm
            const tdFile = row.insertCell();
            tdFile.innerHTML = item.duongDan && item.tenFile
              ? `<a href="${baseUrl}${item.duongDan}" target="_blank">${item.tenFile}</a>`
              : 'Không có';

            // Ngày gửi
            const tdNgay = row.insertCell();
            tdNgay.textContent = new Date(item.ngayThongBao).toLocaleDateString('vi-VN');

            // Nút xem chi tiết
            const tdChiTiet = row.insertCell();
            tdChiTiet.innerHTML = `<button class="xemChiTietBtn">Xem chi tiết</button>`;
            tdChiTiet.querySelector('button').addEventListener('click', () => {
              const ngayGuiFormatted = new Date(item.ngayThongBao).toLocaleDateString("vi-VN");
              const fileThongBao = item.duongDan && item.tenFile
                ? `<a href="${baseUrl}${item.duongDan}" download="${item.tenFile}" target="_blank">${item.tenFile}</a>`
                : "Không có";

              // Gọi API lấy tên người gửi
              fetch(`${baseUrl}/api/TaiKhoan/lay-thong-tin/${item.maNguoiGui}`)
                .then(response => response.json())
                .then(user => {
                  const hoTenNguoiGui = user.hoTen || 'Không rõ';

                  // Cập nhật nội dung popup
                  document.getElementById("popupTBHC").innerHTML = `
                    <h3>${item.tieuDe}</h3>
                    <p><strong>Người gửi:</strong> ${hoTenNguoiGui}</p>
                    <p><strong>Nội dung:</strong> ${item.noiDung}</p>
                    <p><strong>Ngày gửi:</strong> ${ngayGuiFormatted}</p>
                    <p><strong>File đính kèm:</strong> ${fileThongBao}</p>
                  `;

                  document.getElementById('popupThongBaoHanhChinh').style.display = 'flex';
                })
                .catch(error => {
                  console.error('Lỗi khi lấy thông tin người gửi:', error);

                  // Nếu lỗi, vẫn hiển thị popup nhưng không có tên người gửi
                  document.getElementById("popupTBHC").innerHTML = `
                    <h3>${item.tieuDe}</h3>
                    <p><strong>Người gửi:</strong> Không xác định</p>
                    <p><strong>Nội dung:</strong> ${item.noiDung}</p>
                    <p><strong>Ngày gửi:</strong> ${ngayGuiFormatted}</p>
                    <p><strong>File đính kèm:</strong> ${fileThongBao}</p>
                  `;

                  document.getElementById('popupThongBaoHanhChinh').style.display = 'flex';
                });
              });
          });
          
        }
        renderPagination(currentPage, totalPages);
      })
      .catch(error => {
        console.error('Error fetching administrative announcements:', error);
        const row = tbody.insertRow();
        const cell = row.insertCell();
        cell.colSpan = 5;
        cell.textContent = 'Lỗi khi tải thông báo hành chính.';
      });
  }

  // Hàm tạo nút phân trang
  function renderPagination(currentPage, totalPages) {
    const paginationContainer = document.getElementById('paginationContainer');
    paginationContainer.innerHTML = '';

    const maxVisibleButtons = 5;
    const half = Math.floor(maxVisibleButtons / 2);

    let startPage = Math.max(1, currentPage - half);
    let endPage = Math.min(totalPages, currentPage + half);

    // Điều chỉnh nếu ở đầu hoặc cuối danh sách
    if (currentPage <= half) {
      endPage = Math.min(totalPages, maxVisibleButtons);
    } else if (currentPage + half > totalPages) {
      startPage = Math.max(1, totalPages - maxVisibleButtons + 1);
    }

    // Nút về đầu «
    if (currentPage > 1) {
      const firstBtn = createPaginationButton('«', 1);
      paginationContainer.appendChild(firstBtn);
    }

    // Nút lùi 1 trang ‹
    if (currentPage > 1) {
      const prevBtn = createPaginationButton('‹', currentPage - 1);
      paginationContainer.appendChild(prevBtn);
    }

    // Nút trang
    for (let i = startPage; i <= endPage; i++) {
      const btn = createPaginationButton(i, i);
      if (i === currentPage) {
        btn.style.backgroundColor = '#007bff';
        btn.style.color = '#fff';
      }
      paginationContainer.appendChild(btn);
    }

    // Nút tới 1 trang ›
    if (currentPage < totalPages) {
      const nextBtn = createPaginationButton('›', currentPage + 1);
      paginationContainer.appendChild(nextBtn);
    }

    // Nút tới cuối »
    if (currentPage < totalPages) {
      const lastBtn = createPaginationButton('»', totalPages);
      paginationContainer.appendChild(lastBtn);
    }

    function createPaginationButton(label, page) {
      const btn = document.createElement('button');
      btn.textContent = label;
      btn.style.margin = '0 3px';
      btn.style.padding = '5px 10px';
      btn.style.backgroundColor = '#f0f0f0';
      btn.style.color = '#000';
      btn.style.border = 'none';
      btn.style.borderRadius = '4px';
      btn.style.cursor = 'pointer';

      btn.addEventListener('click', () => loadThongBao(page, document.getElementById('loaiThongBaoSelect').value));
      return btn;
    }
  }


  // Đóng popup
  document.querySelector('.close-btn-tb').addEventListener('click', function () {
    document.getElementById('popupThongBaoHanhChinh').style.display = 'none';
  });
});