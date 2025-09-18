let users = [];
let currentPage = 1;
const rowsPerPage = 50;
let totalRecords = 0;

function renderTable(data) {
  const tbody = document.getElementById("userTableBody");
  tbody.innerHTML = "";

  let i = (currentPage - 1) * rowsPerPage + 1;

  data.forEach((user, index) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${i}</td>
      <td>${user.maNguoiDung}</td>
      <td>${user.hoTen}</td>
      <td>${user.soDienThoai}</td>
      <td>${user.email}</td>
      <td>${user.cccd}</td>
      <td>${user.ngaySinh}</td>
      <td>${user.gioiTinh}</td>
      <td>${user.tenDonVi}</td>
      <td>${user.tenBoMon}</td>
      <td>${user.tenVaiTro}</td>
      <td>${user.trangThaiTaiKhoan}</td>
    `;
    i++;
    row.addEventListener("click", function () {
      const selectedUser = data[index];
      showUserDetailModal(selectedUser);
    });
    tbody.appendChild(row);
  });
}

function renderPagination(totalItems) {
  const totalPages = Math.ceil(totalItems / rowsPerPage);
  const pagination = document.getElementById("pagination");
  pagination.innerHTML = "";

  // Giới hạn số trang hiển thị (ví dụ: 5 trang xung quanh)
  const maxVisible = 5;
  let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2));
  let endPage = Math.min(totalPages, startPage + maxVisible - 1);

  // Nếu cuối danh sách thì dịch ngược lại
  if (endPage - startPage < maxVisible - 1) {
    startPage = Math.max(1, endPage - maxVisible + 1);
  }

  // Nút Trước
  const prevLi = document.createElement("li");
  prevLi.className = `page-item ${currentPage === 1 ? "disabled" : ""}`;
  prevLi.innerHTML = `<a class="page-link" href="#">Trước</a>`;
  prevLi.addEventListener("click", function (e) {
    e.preventDefault();
    if (currentPage > 1) {
      fetchUsers(currentPage - 1);
    }
  });
  pagination.appendChild(prevLi);

  // Nếu không ở trang 1 thì thêm "..."
  if (startPage > 1) {
    const firstLi = document.createElement("li");
    firstLi.className = "page-item";
    firstLi.innerHTML = `<a class="page-link" href="#">1</a>`;
    firstLi.addEventListener("click", function (e) {
      e.preventDefault();
      fetchUsers(1);
    });
    pagination.appendChild(firstLi);

    if (startPage > 2) {
      const dots = document.createElement("li");
      dots.className = "page-item disabled";
      dots.innerHTML = `<span class="page-link">...</span>`;
      pagination.appendChild(dots);
    }
  }

  // Các trang chính giữa
  for (let i = startPage; i <= endPage; i++) {
    const li = document.createElement("li");
    li.className = `page-item ${currentPage === i ? "active" : ""}`;
    li.innerHTML = `<a class="page-link" href="#">${i}</a>`;
    li.addEventListener("click", function (e) {
      e.preventDefault();
      fetchUsers(i);
    });
    pagination.appendChild(li);
  }

  // Nếu chưa tới cuối thì thêm "..."
  if (endPage < totalPages) {
    if (endPage < totalPages - 1) {
      const dots = document.createElement("li");
      dots.className = "page-item disabled";
      dots.innerHTML = `<span class="page-link">...</span>`;
      pagination.appendChild(dots);
    }

    const lastLi = document.createElement("li");
    lastLi.className = "page-item";
    lastLi.innerHTML = `<a class="page-link" href="#">${totalPages}</a>`;
    lastLi.addEventListener("click", function (e) {
      e.preventDefault();
      fetchUsers(totalPages);
    });
    pagination.appendChild(lastLi);
  }

  // Nút Sau
  const nextLi = document.createElement("li");
  nextLi.className = `page-item ${
    currentPage === totalPages ? "disabled" : ""
  }`;
  nextLi.innerHTML = `<a class="page-link" href="#">Sau</a>`;
  nextLi.addEventListener("click", function (e) {
    e.preventDefault();
    if (currentPage < totalPages) {
      fetchUsers(currentPage + 1);
    }
  });
  pagination.appendChild(nextLi);
}

function fetchUsers(page = 1) {
  const token = localStorage.getItem("token");

  fetch(`https://localhost:7085/api/NguoiDung/page/${page}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
    },
  })
    .then((response) => {
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return response.json();
    })
    .then((data) => {
      console.log("Dữ liệu API trả về:", data);

      users = data.data && data.data.$values ? data.data.$values : []; // 👈 lấy mảng thật
      totalRecords = data.totalRecords || users.length;
      currentPage = data.pageNumber || page;

      renderTable(users);
      renderPagination(totalRecords);
    })

    .catch((error) => console.error("Lỗi khi lấy dữ liệu:", error));
}


function fillSelect(selectId, dataSet, placeholder) {
  const select = document.getElementById(selectId);
  select.innerHTML = `<option value="">-- ${placeholder} --</option>`;
  [...dataSet].sort().forEach((value) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = value;
    select.appendChild(option);
  });
}
function applyFilters() {
  const keyword = document.getElementById("searchBox").value.toLowerCase();
  const donVi = document.getElementById("filterDonVi").value;
  const boMon = document.getElementById("filterBoMon").value;
  const vaiTro = document.getElementById("filterVaiTro").value;
  const trangThai = document.getElementById("filterTrangThai").value;

  const filteredUsers = users.filter((user) => {
    const matchKeyword =
      user.hoTen.toLowerCase().includes(keyword) ||
      user.email.toLowerCase().includes(keyword);

    const matchDonVi = !donVi || user.tenDonVi === donVi;
    const matchBoMon = !boMon || user.tenBoMon === boMon;
    const matchVaiTro = !vaiTro || user.tenVaiTro === vaiTro;
    const matchTrangThai = !trangThai || user.trangThaiTaiKhoan === trangThai;

    return (
      matchKeyword && matchDonVi && matchBoMon && matchVaiTro && matchTrangThai
    );
  });

  currentPage = 1;
  renderTable(filteredUsers);
}




function populateFilterOptions(data) {
  const donViSet = new Set();
  const boMonSet = new Set();
  const vaiTroSet = new Set();
  const trangThaiSet = new Set();

  data.forEach((user) => {
    if (user.tenDonVi) donViSet.add(user.tenDonVi);
    if (user.tenBoMon) boMonSet.add(user.tenBoMon);
    if (user.tenVaiTro) vaiTroSet.add(user.tenVaiTro);
    trangThaiSet.add(user.trangThaiTaiKhoan ? "Đang hoạt động" : "Bị khóa");
  });

  fillSelect("filterDonVi", donViSet, "Đơn vị");
  fillSelect("filterBoMon", boMonSet, "Bộ môn");
  fillSelect("filterVaiTro", vaiTroSet, "Vai trò");
  fillSelect("filterTrangThai", trangThaiSet, "Trạng thái");
}
function fillSelect(selectId, dataSet, placeholder) {
  const select = document.getElementById(selectId);
  select.innerHTML = `<option value="">-- ${placeholder} --</option>`;
  [...dataSet].sort().forEach((value) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = value;
    select.appendChild(option);
  });
}


document.addEventListener("DOMContentLoaded", function () {
  fetchUsers(1);

  document.getElementById("searchBox").addEventListener("input", applyFilters);
  document.getElementById("filterDonVi").addEventListener("change", applyFilters);
  document.getElementById("filterBoMon").addEventListener("change", applyFilters);
  document.getElementById("filterVaiTro").addEventListener("change", applyFilters);
  document.getElementById("filterTrangThai").addEventListener("change", applyFilters);

  document.getElementById("resetFilterBtn").addEventListener("click", function () {
    document.getElementById("searchBox").value = "";
    document.getElementById("filterDonVi").value = "";
    document.getElementById("filterBoMon").value = "";
    document.getElementById("filterVaiTro").value = "";
    document.getElementById("filterTrangThai").value = "";
    renderTable(users);
  });
});

function setSelectByText(selectId, targetText) {
  const select = document.getElementById(selectId);
  const options = Array.from(select.options);

  const matched = options.find((opt) => opt.text.trim() === targetText.trim());
  if (matched) {
    select.value = matched.value;
  }
}

let selectedUserForModal = null;

function showUserDetailModal(user) {
  selectedUserForModal = user;

  const tbody = document.getElementById("userDetailTableBody");
  tbody.innerHTML = `
      <tr><th>Mã người dùng</th><td>${user.maNguoiDung}</td></tr>
      <tr><th>Họ tên</th><td>${user.hoTen}</td></tr>
      <tr><th>SĐT</th><td>${user.soDienThoai}</td></tr>
      <tr><th>Email</th><td>${user.email}</td></tr>
      <tr><th>CCCD</th><td>${user.cccd}</td></tr>
      <tr><th>Ngày sinh</th><td>${user.ngaySinh}</td></tr>
      <tr><th>Giới tính</th><td>${user.gioiTinh}</td></tr>
      <tr><th>Đơn vị</th><td>${user.tenDonVi}</td></tr>
      <tr><th>Bộ môn</th><td>${user.tenBoMon}</td></tr>
      <tr><th>Vai trò</th><td>${user.tenVaiTro}</td></tr>
      <tr><th>Trạng thái</th><td>${
        user.trangThaiTaiKhoan ? "Đang hoạt động" : "Bị khóa"
      }</td></tr>
  `;
  userDetailModal.show();
}

// Bắt sự kiện nút "Cập nhật thông tin"
document.getElementById("btnUpdateUser").addEventListener("click", () => {
  if (!selectedUserForModal) return;

  // Gán dữ liệu user vào form edit
  document.getElementById("editMaNguoiDung").value =
    selectedUserForModal.maNguoiDung;
  document.getElementById("editHoTen").value = selectedUserForModal.hoTen || "";
  document.getElementById("editSoDienThoai").value =
    selectedUserForModal.soDienThoai || "";
  document.getElementById("editEmail").value = selectedUserForModal.email || "";
  document.getElementById("editCCCD").value = selectedUserForModal.cccd || "";
  document.getElementById("editNgaySinh").value = selectedUserForModal.ngaySinh
    ? selectedUserForModal.ngaySinh.split("T")[0]
    : ""; // Nếu là   dạng datetime
  document.getElementById("editGioiTinh").value =
    selectedUserForModal.gioiTinh || "Nam";
  setSelectByText("editMaDonVi", selectedUserForModal.tenDonVi);
  setSelectByText("editMaBoMon", selectedUserForModal.tenBoMon);
  setSelectByText("editMaVaiTro", selectedUserForModal.tenVaiTro);
  // Ẩn modal chi tiết, hiện modal edit
  const detailModalEl = document.getElementById("userDetailModal");
  const detailModal = bootstrap.Modal.getInstance(detailModalEl);
  detailModal.hide();

  const editModal = new bootstrap.Modal(
    document.getElementById("editUserModal")
  );
  editModal.show();
});


async function loadSelectOptions() {
  const [donViRes, boMonRes, vaiTroRes] = await Promise.all([
    fetch("https://localhost:7085/api/DonViToChuc"),
    fetch("https://localhost:7085/api/BoMon"),
    fetch("https://localhost:7085/api/VaiTro/layvaitrovoima"),
  ]);

  const donViData = await donViRes.json();
  const boMonData = await boMonRes.json();
  const vaiTroData = await vaiTroRes.json();

  const donViList = donViData.$values || [];
  const boMonList = boMonData.$values || [];
  const vaiTroList = vaiTroData.$values || [];

  // --- gán vào form edit ---
  document.getElementById("editMaDonVi").innerHTML = donViList
    .map((dv) => `<option value="${dv.tenDonVi}">${dv.tenDonVi}</option>`)
    .join("");
  document.getElementById("editMaBoMon").innerHTML = boMonList
    .map((bm) => `<option value="${bm.tenBoMon}">${bm.tenBoMon}</option>`)
    .join("");
  document.getElementById("editMaVaiTro").innerHTML = vaiTroList
    .map((vt) => `<option value="${vt.tenVaiTro}">${vt.tenVaiTro}</option>`)
    .join("");

  // --- gán vào filter ---
  document.getElementById("filterDonVi").innerHTML += donViList
    .map((dv) => `<option value="${dv.tenDonVi}">${dv.tenDonVi}</option>`)
    .join("");
  document.getElementById("filterBoMon").innerHTML += boMonList
    .map((bm) => `<option value="${bm.tenBoMon}">${bm.tenBoMon}</option>`)
    .join("");
  document.getElementById("filterVaiTro").innerHTML += vaiTroList
    .map((vt) => `<option value="${vt.tenVaiTro}">${vt.tenVaiTro}</option>`)
    .join("");

  // Trạng thái thì không cần gọi API, bạn có thể gán sẵn
  document.getElementById("filterTrangThai").innerHTML = `
  <option value="">-- Trạng thái --</option>
  <option value="Đang hoạt động">Đang hoạt động</option>
  <option value="Bị khóa">Bị khóa</option>
`;

}


function openEditUserModal(user) {
  // user = dữ liệu người dùng đang muốn sửa
  document.getElementById("editMaNguoiDung").value = user.maNguoiDung;
  document.getElementById("editHoTen").value = user.hoTen;
  document.getElementById("editSoDienThoai").value = user.soDienThoai;
  document.getElementById("editEmail").value = user.email;
  document.getElementById("editCCCD").value = user.cccd;
  document.getElementById("editNgaySinh").value =
    user.ngaySinh?.split("T")[0] || "";
  document.getElementById("editGioiTinh").value = user.gioiTinh || "";
  document.getElementById("editMaDonVi").value = user.maDonVi;
  document.getElementById("editMaBoMon").value = user.maBoMon;
  document.getElementById("editMaVaiTro").value = user.maVaiTro;

  const modal = new bootstrap.Modal(document.getElementById("editUserModal"));
  modal.show();
}

document
  .getElementById("btnSaveEditUser")
  .addEventListener("click", async () => {
    const data = {
      maNguoiDung: document.getElementById("editMaNguoiDung").value,
      hoTen: document.getElementById("editHoTen").value,
      soDienThoai: document.getElementById("editSoDienThoai").value,
      email: document.getElementById("editEmail").value,
      cccd: document.getElementById("editCCCD").value,
      ngaySinh: document.getElementById("editNgaySinh").value || null,
      gioiTinh: document.getElementById("editGioiTinh").value,
      maDonVi: document.getElementById("editMaDonVi").value,
      maBoMon: document.getElementById("editMaBoMon").value,
      maVaiTro: document.getElementById("editMaVaiTro").value,
    };

    console.log("Dữ liệu cập nhật gửi đi:", data);
    const token = localStorage.getItem("token");
    try {
      const response = await fetch(
        "https://localhost:7085/api/NguoiDung/capnhat",
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },

          body: JSON.stringify(data),
        }
      );

      if (response.ok) {
        showMessageModal("Cập nhật thành công!");
        const modalInstance = bootstrap.Modal.getInstance(
          document.getElementById("editUserModal")
        );
        modalInstance.hide();
        fetchUsers();
      } else {
        const errorText = await response.text();
        showMessageModal(errorText);
      }
    } catch (error) {
      console.error("Lỗi cập nhật:", error);
      showMessageModal("Lỗi xảy ra trong quá trình cập nhật");
    }
  });

// Gọi load option khi trang load xong
document.addEventListener("DOMContentLoaded", loadSelectOptions);

const userDetailModalEl = document.getElementById("userDetailModal");
const userDetailModal =
  bootstrap.Modal.getInstance(userDetailModalEl) ||
  new bootstrap.Modal(userDetailModalEl);

const confirmActionModalEl = document.getElementById("confirmActionModal");
const confirmActionModal = new bootstrap.Modal(confirmActionModalEl, {
  backdrop: "static",
  keyboard: false,
});

const messageModalEl = document.getElementById("messageModal");
const messageModal = new bootstrap.Modal(messageModalEl);

// Hiện modal thông báo
function showMessageModal(message) {
  document.getElementById("messageModalBody").textContent = message;
  messageModal.show();
}

document.getElementById("exportCsvBtn").addEventListener("click", () => {
  const token = localStorage.getItem("token");
  fetch("https://localhost:7085/api/NguoiDung/export-csv-save", {
    headers: {
      "Authorization": `Bearer ${token}`
    }
  })
});




















// Nút đổi trạng thái
document
  .getElementById("btnToggleStatus")
  .addEventListener("click", function () {
    if (!selectedUserForModal) return;

    confirmActionModal.show();

    const confirmYesBtn = document.getElementById("confirmYesBtn");
    confirmYesBtn.replaceWith(confirmYesBtn.cloneNode(true));
    const newConfirmYesBtn = document.getElementById("confirmYesBtn");
    const token = localStorage.getItem("token");
    newConfirmYesBtn.onclick = function () {
      fetch(
        `https://localhost:7085/api/NguoiDung/doitrangthai/${selectedUserForModal.maNguoiDung}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      ).then((response) => {
        if (response.ok) {
          fetchUsers();
          confirmActionModal.hide();
          console.log(userDetailModal);
          userDetailModal.hide();
        } else {
          showMessageModal("Có lỗi khi cập nhật trạng thái.");
        }
      });
    };
  });

// Nút reset mật khẩu
document
  .getElementById("btnResetPassword")
  .addEventListener("click", function () {
    if (!selectedUserForModal) return;

    confirmActionModal.show();

    const confirmYesBtn = document.getElementById("confirmYesBtn");
    confirmYesBtn.replaceWith(confirmYesBtn.cloneNode(true));
    const newConfirmYesBtn = document.getElementById("confirmYesBtn");
    const token = localStorage.getItem("token");
    newConfirmYesBtn.onclick = function () {
      fetch(
        `https://localhost:7085/api/NguoiDung/resetMatKhau/${selectedUserForModal.maNguoiDung}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      ).then((response) => {
        if (response.ok) {
          confirmActionModal.hide();
          userDetailModal.hide();
        } else {
          showMessageModal("Lỗi khi đặt lại mật khẩu.");
        }
      });
    };
  });

document.getElementById("btnSaveUser").addEventListener("click", function () {
  const form = document.getElementById("addUserForm");
  const formData = new FormData(form);
  const data = {};

  formData.forEach((value, key) => {
    data[key] = value.trim();
  });

  // Validate các trường bắt buộc
  if (!data.HoTen) {
    showMessageModal("Vui lòng nhập Họ tên.");
    return;
  }
  if (!data.Email) {
    showMessageModal("Vui lòng nhập Email.");
    return;
  }
  if (!data.SoDienThoai) {
    showMessageModal("Vui lòng nhập Số điện thoại.");
    return;
  }
  if (!data.MaVaiTro || data.MaVaiTro === "undefined" || data.MaVaiTro === "") {
    showMessageModal("Vui lòng chọn Vai trò.");
    return;
  }
  if (!data.GioiTinh) {
    showMessageModal("Vui lòng chọn Giới tính.");
    return;
  }
  if (!data.NgaySinh) {
    showMessageModal("Vui lòng chọn Ngày sinh.");
    return;
  }

  // Validate email
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(data.Email)) {
    showMessageModal("Email không hợp lệ.");
    return;
  }

  // Validate số điện thoại: chỉ gồm số, 10-11 chữ số
  const phonePattern = /^\d{10,11}$/;
  if (!phonePattern.test(data.SoDienThoai)) {
    showMessageModal("Số điện thoại không hợp lệ (phải là 10 hoặc 11 chữ số).");
    return;
  }

  const ngaySinhRaw = data.NgaySinh;
  if (!ngaySinhRaw) {
    showMessageModal("Vui lòng chọn ngày sinh hợp lệ!");
    return;
  }

  const dateObj = new Date(ngaySinhRaw);
  if (isNaN(dateObj)) {
    showMessageModal("Ngày sinh không hợp lệ!");
    return;
  }

  const dd = String(dateObj.getDate()).padStart(2, "0");
  const mm = String(dateObj.getMonth() + 1).padStart(2, "0");
  const yyyy = dateObj.getFullYear();

  data.NgaySinh = `${dd}-${mm}-${yyyy}`;

  console.log("Data gửi lên:", data);

  fetch("https://localhost:7085/api/TaiKhoan/taonguoidung", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
    body: JSON.stringify(data),
  })
    .then((response) => {
      if (response.ok) {
        return response.json();
      } else {
        throw new Error("Lỗi khi thêm người dùng");
      }
    })
    .then((json) => {
      showMessageModal("Thêm người dùng thành công!");
      form.reset();
      bootstrap.Modal.getInstance(
        document.getElementById("addUserModal")
      ).hide();
      fetchUsers(); // Làm mới danh sách nếu có
    })
    .catch((err) => {
      showMessageModal(err.message || "Có lỗi xảy ra.");
    });
});

function showMessageModal(message) {
  document.getElementById("messageModalBody").textContent = message;
  const modal = new bootstrap.Modal(document.getElementById("messageModal"));
  modal.show();
}

// Gọi API và fill select
async function populateSelect(url, selectId, valueField, textField) {
  try {
    const token = localStorage.getItem("token");
    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    });
    if (!res.ok) throw new Error(`Lỗi khi gọi API, status: ${res.status}`);

    const datas = await res.json();
    const data = datas.$values || [];
    const select = document.getElementById(selectId);
    select.innerHTML = `<option value="">-- Chọn --</option>`;

    data.forEach((item) => {
      const option = document.createElement("option");
      option.value = item[valueField];
      option.textContent = item[textField];
      select.appendChild(option);
    });
  } catch (err) {
    console.error("Lỗi nạp dữ liệu:", err);
    showMessageModal("Không thể tải dữ liệu " + selectId);
  }
}

// Khi modal hiển thị, gọi API
document
  .getElementById("addUserModal")
  .addEventListener("show.bs.modal", function () {
    populateSelect(
      "https://localhost:7085/api/DonViToChuc",
      "selectMaDonVi",
      "maDonVi",
      "tenDonVi"
    );
    populateSelect(
      "https://localhost:7085/api/BoMon",
      "selectMaBoMon",
      "maBoMon",
      "tenBoMon"
    );
    populateSelect(
      "https://localhost:7085/api/VaiTro/layvaitrovoima",
      "selectMaVaiTro",
      "maVaiTro",
      "tenVaiTro"
    );
  });

function formatDateToDDMMYYYY(dateStr) {
  const date = new Date(dateStr);
  const dd = String(date.getDate()).padStart(2, "0");
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const yyyy = date.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
}

document.getElementById("avatar").addEventListener("click", () => {
  const dropdown = document.getElementById("avatarDropdown");
  dropdown.style.display =
    dropdown.style.display === "block" ? "none" : "block";
});

document.getElementById("logout").addEventListener("click", () => {
  document.getElementById("logoutModal").style.display = "block";
});

document.getElementById("closeModal").addEventListener("click", () => {
  document.getElementById("logoutModal").style.display = "none";
});

document.getElementById("cancelLogout").addEventListener("click", () => {
  document.getElementById("logoutModal").style.display = "none";
});

document.getElementById("confirmLogout").addEventListener("click", () => {
  localStorage.removeItem("token");
  window.location.replace("/dangnhap.html");
});

document.getElementById("hamburger").addEventListener("click", () => {
  document.getElementById("hamburger").classList.toggle("active");
  document.getElementById("sidebar").classList.toggle("show");
});

window.onload = function () {
  const token = localStorage.getItem("token");
  if (!token) {
    if (confirm("Bạn cần đăng nhập lại. Chuyển đến trang đăng nhập?")) {
      window.location.href = "/dangnhap.html";
    } else {
      window.history.back();
    }
  }
};

document.querySelectorAll(".has-submenu").forEach((item) => {
  item.addEventListener("click", (e) => {
    // Đảm bảo chỉ xử lý khi click vào <a> của menu chính, không phải submenu
    if (e.target.tagName !== "A" || e.target.closest(".submenu")) return;

    const submenu = item.querySelector(".submenu");
    item.classList.toggle("active");

    // Toggle submenu hiển thị
    if (submenu) {
      submenu.style.display =
        submenu.style.display === "block" ? "none" : "block";
    }
  });
});

//--------------------------------------------------------------------------------
//hiện thông tin người dùng

// Hàm giải mã JWT và lấy mã người dùng
function getUserIdFromToken() {
  const token = localStorage.getItem("token"); // Đảm bảo bạn lưu token với key này khi đăng nhập

  if (!token) {
    console.error("Token không tồn tại");
    return null;
  }

  try {
    // Giải mã token bằng jwt-decode
    const decodedToken = jwt_decode(token);

    // Lấy mã người dùng từ claim nameidentifier
    return decodedToken[
      "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"
    ];
  } catch (error) {
    console.error("Lỗi khi giải mã token:", error);
    return null;
  }
}

// Thêm nút chỉnh sửa
document
  .getElementById("editButton")
  .addEventListener("click", async function () {
    const editableFields = document.querySelectorAll("#userInfo span");
    editableFields.forEach((field) => {
      // Nếu là các trường thông thường => cho phép contentEditable
      if (!["maDonVi", "maBoMon", "maVaiTro"].includes(field.id)) {
        field.contentEditable = true;
        field.style.backgroundColor = "#f5f5f5";
      }
    });

    await Promise.all([
      showSelectFor(
        "maDonVi",
        "https://localhost:7085/api/DonViToChuc",
        "maDonVi",
        "tenDonVi"
      ),
      showSelectFor(
        "maBoMon",
        "https://localhost:7085/api/BoMon",
        "maBoMon",
        "tenBoMon"
      ),
      showSelectFor(
        "maVaiTro",
        "https://localhost:7085/api/VaiTro",
        "maVaiTro",
        "tenVaiTro"
      ),
    ]);

    document.getElementById("editButton").style.display = "none";
    document.getElementById("updateButton").style.display = "inline-block";
  });

// Hàm render <select> thay cho <span>
async function showSelectFor(fieldId, apiUrl, valueField, labelField) {
  const spanElement = document.getElementById(fieldId);
  const currentValue = spanElement.getAttribute("data-value");

  const response = await fetch(apiUrl);
  let data = await response.json();

  // Di chuyển phần tử hiện tại lên đầu danh sách
  data.sort((a, b) =>
    a[valueField] === currentValue ? -1 : b[valueField] === currentValue ? 1 : 0
  );

  const select = document.createElement("select");
  select.id = `${fieldId}Select`;

  data.forEach((item) => {
    const option = document.createElement("option");
    option.value = item[valueField];
    option.text = item[labelField];
    if (item[valueField] === currentValue) {
      option.selected = true;
    }
    select.appendChild(option);
  });

  spanElement.replaceWith(select);
}

document
  .getElementById("updateButton")
  .addEventListener("click", async function () {
    const maNguoiDung = getUserIdFromToken();

    if (!maNguoiDung) {
      alert("Không thể lấy mã người dùng từ token");
      return;
    }

    // Lấy <select> nếu tồn tại
    const boMonSelect = document.getElementById("maBoMonSelect");
    const donViSelect = document.getElementById("maDonViSelect");
    const vaiTroSelect = document.getElementById("maVaiTroSelect");

    const updatedUserInfo = {
      hoTen: document.getElementById("hoTen").innerText,
      gioiTinh: document.getElementById("gioiTinh").innerText,
      soDienThoai: document.getElementById("soDienThoai").innerText,
      email: document.getElementById("email").innerText,
      ngaySinh: document.getElementById("ngaySinh").innerText,
      cccd: document.getElementById("cccd").innerText,
      maDonVi: donViSelect
        ? donViSelect.value
        : document.getElementById("maDonVi").innerText,
      maBoMon: boMonSelect
        ? boMonSelect.value
        : document.getElementById("maBoMon").innerText,
      maVaiTro: vaiTroSelect
        ? vaiTroSelect.value
        : document.getElementById("maVaiTro").innerText,
      trangThaiTaiKhoan: document.getElementById("trangThaiTaiKhoan").innerText,
    };

    try {
      const response = await fetch(
        `https://localhost:7085/api/TaiKhoan/${maNguoiDung}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          body: JSON.stringify(updatedUserInfo),
        }
      );

      if (response.ok) {
        const result = await response.json();
        alert(result.message);

        // Hiện nút chỉnh sửa, ẩn nút cập nhật
        document.getElementById("editButton").style.display = "inline-block";
        document.getElementById("updateButton").style.display = "none";

        // Tắt contenteditable
        const editableFields = document.querySelectorAll(
          '#userInfo [contenteditable="true"]'
        );
        editableFields.forEach((field) => {
          field.contentEditable = false;
          field.style.backgroundColor = "";
        });

        // Đổi <select> về lại <span>
        restoreSelectToSpan("maDonVi", "maDonViSelect");
        restoreSelectToSpan("maBoMon", "maBoMonSelect");
        restoreSelectToSpan("maVaiTro", "maVaiTroSelect");

        // Gán lại tên từ option đã chọn
        if (boMonSelect) {
          document.getElementById("maBoMon").innerText =
            boMonSelect.options[boMonSelect.selectedIndex].text;
        }
        if (donViSelect) {
          document.getElementById("maDonVi").innerText =
            donViSelect.options[donViSelect.selectedIndex].text;
        }
        if (vaiTroSelect) {
          document.getElementById("maVaiTro").innerText =
            vaiTroSelect.options[vaiTroSelect.selectedIndex].text;
        }
      } else {
        const errorRes = await response.json();
        alert(errorRes.message || "Cập nhật không thành công");
      }
    } catch (error) {
      console.error("Lỗi khi gọi API:", error);
      alert("Đã xảy ra lỗi, vui lòng thử lại.");
    }
  });

// Hàm khôi phục lại span sau khi cập nhật
function restoreSelectToSpan(fieldId, selectId) {
  const selectEl = document.getElementById(selectId);
  if (!selectEl) return;

  const span = document.createElement("span");
  span.id = fieldId;
  span.innerText = selectEl.value;

  selectEl.replaceWith(span);
}

async function loadOptions() {
  try {
    const [boMonRes, donViRes, vaiTroRes] = await Promise.all([
      fetch("https://localhost:7085/api/BoMon"),
      fetch("https://localhost:7085/api/DonViToChuc"),
      fetch("https://localhost:7085/api/VaiTro"),
    ]);

    const [boMonList, donViList, vaiTroList] = await Promise.all([
      boMonRes.json(),
      donViRes.json(),
      vaiTroRes.json(),
    ]);

    const selectBoMon = document.getElementById("selectBoMon");
    const selectDonVi = document.getElementById("selectDonVi");
    const selectVaiTro = document.getElementById("selectVaiTro");

    // Bộ môn
    selectBoMon.innerHTML = "";
    boMonList.forEach((item) => {
      const option = document.createElement("option");
      option.value = item.maBoMon;
      option.text = item.tenBoMon;
      selectBoMon.appendChild(option);
    });

    // Đơn vị
    selectDonVi.innerHTML = "";
    donViList.forEach((item) => {
      const option = document.createElement("option");
      option.value = item.maDonVi;
      option.text = item.tenDonVi;
      selectDonVi.appendChild(option);
    });

    // Vai trò
    selectVaiTro.innerHTML = "";
    vaiTroList.forEach((item) => {
      const option = document.createElement("option");
      option.value = item.maVaiTro;
      option.text = item.tenVaiTro;
      selectVaiTro.appendChild(option);
    });

    // Đặt giá trị ban đầu khớp với dữ liệu cũ
    selectBoMon.value = document.getElementById("maBoMon").innerText;
    selectDonVi.value = document.getElementById("maDonVi").innerText;
    selectVaiTro.value = document.getElementById("maVaiTro").innerText;

    // Ẩn span và hiển thị select
    document.getElementById("maBoMon").style.display = "none";
    document.getElementById("maDonVi").style.display = "none";
    document.getElementById("maVaiTro").style.display = "none";
    selectBoMon.style.display = "inline-block";
    selectDonVi.style.display = "inline-block";
    selectVaiTro.style.display = "inline-block";
  } catch (error) {
    console.error("Lỗi tải danh sách:", error);
    alert("Không thể tải danh sách bộ môn, đơn vị hoặc vai trò");
  }
}

// Sử dụng mã người dùng để gọi API
async function getUserInfo() {
  showUserInfo();
  const maNguoiDung = getUserIdFromToken();

  if (!maNguoiDung) {
    alert("Không thể lấy mã người dùng từ token");
    return;
  }

  try {
    const response = await fetch(
      `https://localhost:7085/api/TaiKhoan/lay-thong-tin/${maNguoiDung}`
    );

    if (response.ok) {
      const userData = await response.json();

      // Cập nhật các thông tin cơ bản
      document.getElementById("hoTen").innerText = userData.hoTen;
      document.getElementById("gioiTinh").innerText = userData.gioiTinh;
      document.getElementById("soDienThoai").innerText = userData.soDienThoai;
      document.getElementById("email").innerText = userData.email;
      // Format lại ngày sinh từ yyyy-MM-dd sang dd-MM-yyyy
      const dateObj = new Date(userData.ngaySinh);
      const formattedNgaySinh = `${String(dateObj.getDate()).padStart(
        2,
        "0"
      )}-${String(dateObj.getMonth() + 1).padStart(
        2,
        "0"
      )}-${dateObj.getFullYear()}`;
      document.getElementById("ngaySinh").innerText = formattedNgaySinh;
      document.getElementById("cccd").innerText = userData.cccd;
      document.getElementById("trangThaiTaiKhoan").innerText =
        userData.trangThaiTaiKhoan;

      // Lấy mã
      const maDonVi = userData.maDonVi;
      const maBoMon = userData.maBoMon;
      const maVaiTro = userData.maVaiTro;

      // Gọi thêm các API để lấy tên tương ứng
      const [donViRes, boMonRes, vaiTroRes] = await Promise.all([
        fetch(
          `https://localhost:7085/api/DonViToChuc/lay-thong-tin/${maDonVi}`
        ),
        maBoMon
          ? fetch(`https://localhost:7085/api/BoMon/lay-thong-tin/${maBoMon}`)
          : null,
        fetch(`https://localhost:7085/api/VaiTro/lay-thong-tin/${maVaiTro}`),
      ]);

      // Hiển thị tên đơn vị
      if (donViRes.ok) {
        const donViData = await donViRes.json();
        document.getElementById("maDonVi").innerText = donViData.tenDonVi;
      } else {
        document.getElementById("maDonVi").innerText = "Không xác định";
      }

      // Hiển thị tên bộ môn
      if (boMonRes && boMonRes.ok) {
        const boMonData = await boMonRes.json();
        document.getElementById("maBoMon").innerText = boMonData.tenBoMon;
      } else {
        document.getElementById("maBoMon").innerText = "Không có bộ môn";
      }

      // Hiển thị tên vai trò
      if (vaiTroRes.ok) {
        const vaiTroData = await vaiTroRes.json();
        document.getElementById("maVaiTro").innerText = vaiTroData.tenVaiTro;
      } else {
        document.getElementById("maVaiTro").innerText = "Không xác định";
      }

      document.getElementById("userInfo").style.display = "block";
    } else {
      alert("Không thể lấy thông tin người dùng");
    }
  } catch (error) {
    console.error("Lỗi khi gọi API:", error);
  }

  document.getElementById("userInfo").style.display = "block";
}

// Xử lý sự kiện khi click vào "Thông tin tài khoản"
document
  .getElementById("thongTinTaiKhoanLink")
  .addEventListener("click", function (event) {
    event.preventDefault();
    getUserInfo();
    showUserInfo();
  });
document.getElementById("closeUserInfo").addEventListener("click", function () {
  document.getElementById("userInfo").style.display = "none";
});

// Hiển thị userInfo và nền mờ
function showUserInfo() {
  document.getElementById("userInfo").style.display = "block";
  document.getElementById("overlay").style.display = "block";
}

// Ẩn userInfo và nền mờ
document.getElementById("closeUserInfo").addEventListener("click", function () {
  document.getElementById("userInfo").style.display = "none";
  document.getElementById("overlay").style.display = "none";
});

/// ===============================
// Tham chiếu đến các phần tử HTML
// ===============================
const sendOtpButton = document.getElementById("sendOtpButton");
const submitNewPasswordButton = document.getElementById(
  "submitNewPasswordButton"
);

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
const closeChangePasswordModal = document.getElementById(
  "closeChangePasswordModal"
);

// ===============================
// Mở modal gửi OTP
// ===============================
const changePasswordLink = document.querySelector(
  '[data-action="change-password"]'
);
if (changePasswordLink) {
  changePasswordLink.addEventListener("click", function (event) {
    event.preventDefault();
    otpModal.style.display = "block";
  });
}

// ===============================
// Gửi OTP về email
// ===============================
sendOtpButton.addEventListener("click", async function (event) {
  event.preventDefault();

  const email = emailInput.value.trim();
  if (!email) {
    alert("Vui lòng nhập email");
    return;
  }

  loading.style.display = "block";

  try {
    const response = await fetch(
      "https://localhost:7085/api/TaiKhoan/gui-ma-otp",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      }
    );

    loading.style.display = "none";

    const responseText = await response.text();

    if (!response.ok) {
      throw new Error(responseText || "Không thể gửi mã OTP");
    }

    otpSentMessage.innerText = responseText;
    otpSentMessage.style.display = "block";

    // Hiển thị modal nhập OTP sau 2 giây
    setTimeout(() => {
      otpModal.style.display = "none";
      changePasswordModal.style.display = "block";
    }, 2000);
  } catch (error) {
    loading.style.display = "none";
    console.error("Lỗi gửi OTP:", error);
    alert("Có lỗi xảy ra khi gửi OTP: " + error.message);
  }
});

// ===============================
// Gửi yêu cầu đổi mật khẩu
// ===============================
submitNewPasswordButton.addEventListener("click", async function (event) {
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
    const response = await fetch(
      "https://localhost:7085/api/TaiKhoan/thay-doi-mat-khau",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp, newPassword: newPass }),
      }
    );

    const responseText = await response.text();

    if (!response.ok) {
      throw new Error(responseText || "Không thể đổi mật khẩu");
    }

    passwordChangeMessage.innerText = responseText;
    passwordChangeMessage.style.display = "block";

    setTimeout(() => {
      changePasswordModal.style.display = "none";
    }, 5000);
  } catch (error) {
    console.error("Lỗi đổi mật khẩu:", error);
    alert("Có lỗi xảy ra khi đổi mật khẩu: " + error.message);
  }
});

// ===============================
// Đóng các modal
// ===============================
closeOtpModal.addEventListener("click", () => {
  otpModal.style.display = "none";
});

closeChangePasswordModal.addEventListener("click", () => {
  changePasswordModal.style.display = "none";
});
