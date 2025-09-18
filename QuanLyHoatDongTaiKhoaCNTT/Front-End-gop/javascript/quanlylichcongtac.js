let currentMaLich = null;
let currentTieuDe = null;
let currentNoiDung = null;
let currentThoiGian = null;
let currentDiaDiem = null;
let currentTaiLieu = null;
const apiUrl = "https://localhost:7085/api/LichCongTac";

document.getElementById("createScheduleForm").addEventListener("submit", function (event) {
    event.preventDefault();

    const tieuDe = document.getElementById("tieuDe").value;
    const noiDung = document.getElementById("noiDung").value;
    const thoiGian = document.getElementById("thoiGian").value;
    const diaDiem = document.getElementById("diaDiem").value;
    const taiLieu = document.getElementById("taiLieu").files[0]; // lấy file
    const maNguoiGiao = getUserIdFromToken(); // Lấy từ token người đăng nhập

    const formData = new FormData();
    formData.append("TieuDe", tieuDe);
    formData.append("NoiDung", noiDung);
    formData.append("ThoiGian", thoiGian);
    formData.append("DiaDiem", diaDiem);
    formData.append("MaNguoiGiao", maNguoiGiao);

    if (taiLieu) {
        formData.append("TaiLieu", taiLieu); // thêm file nếu có
    }

    fetch(apiUrl + "/TaoMoi", {
        method: "POST",
        body: formData, // KHÔNG cần headers Content-Type vì trình duyệt tự gán boundary cho multipart/form-data
    })
        .then((response) => {
            if (!response.ok) throw new Error("Tạo lịch thất bại");
            return response.json();
        })
        .then((data) => {
            const successModal = new bootstrap.Modal(document.getElementById("successModal"));
            successModal.show();
            document.getElementById("createScheduleForm").reset();
            loadScheduleData();
        })
        .catch((error) => {
            showMessageModal("Lỗi: " + error.message);
        });
});


function themNguoiThamGia(event, maLich) {
    event.preventDefault();

    // Lấy id người dùng từ select2
    const maNguoiDung = $('#nguoiDungSelect').val();

    if (!maNguoiDung) {
        showMessageModal("Vui lòng chọn người dùng.");
        return;
    }

    // Hiển thị modal xác nhận
    const modalContent = `
    <div class="modal fade" id="confirmAddModal" tabindex="-1" aria-labelledby="confirmAddLabel" aria-hidden="true">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title" id="confirmAddLabel">Xác nhận thêm người dùng</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <div class="modal-body">
            Bạn có chắc muốn thêm người dùng này vào lịch công tác không?
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Huỷ</button>
            <button type="button" id="confirmAddBtn" class="btn btn-primary" style="background-color: green;">Xác nhận</button>
          </div>
        </div>
      </div>
    </div>
  `;

    if (!document.getElementById('confirmAddModal')) {
        document.body.insertAdjacentHTML('beforeend', modalContent);
    }

    const modal = new bootstrap.Modal(document.getElementById('confirmAddModal'));
    modal.show();

    document.getElementById('confirmAddBtn').onclick = function () {
        fetch('https://localhost:7085/api/LichCongTac/ThemNguoiThamGia', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ MaLichCongTac: maLich, MaNguoiDung: maNguoiDung })
        })
            .then(async response => {
                modal.hide();
                if (response.ok) {
                    showMessageModal("Thêm người dùng thành công.");
                    showScheduleDetail(currentMaLich, currentTieuDe, currentNoiDung, currentThoiGian, currentDiaDiem, currentTaiLieu);
                } else if (response.status === 409) {
                    const data = await response.json();
                    showMessageModal(data.message || "Người dùng đã được thêm trước đó.");
                } else {
                    const data = await response.json();
                    showMessageModal(data.message || "Lỗi khi thêm người dùng.");
                }
            })
            .catch(err => {
                modal.hide();
                showMessageModal("Lỗi: " + err.message);
            });
    };
}



function showMessageModal(message) {
    const modalBody = document.getElementById("messageModalBody");
    modalBody.textContent = message;
    const messageModal = new bootstrap.Modal(document.getElementById("messageModal"));
    messageModal.show();
}


let currentPage = 1;
const pageSize = 5;
let fullScheduleData = [];

function loadScheduleData() {
    fetch(`${apiUrl}/admin/danhsach`)
        .then((response) => response.json())
        .then((data) => {
            fullScheduleData = data.$values || [];;
            renderSchedulePage(currentPage);
            renderPaginationControls();
        })
        .catch((error) => {
            console.error("Error:", error);
        });
}

function renderSchedulePage(page) {
    const tableBody = document.getElementById("lichCongTacList");
    tableBody.innerHTML = "";

    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    const pageData = fullScheduleData.slice(start, end);

    pageData.forEach((schedule) => {
        const row = document.createElement("tr");
        const isPast = new Date(schedule.thoiGian) < new Date();

        row.innerHTML = `
            <td>
                <div class="list-group-item d-flex justify-content-between align-items-center shadow-sm rounded px-3 py-2 list-group-item-action
                    ${isPast ? 'bg-light text-muted' : ''}"
                    style="cursor: pointer;"
                    onclick="showScheduleDetail(
                        '${schedule.maLichCongTac}',
                        '${escapeHtml(schedule.tieuDe)}',
                        '${escapeHtml(schedule.noiDung)}',
                        '${schedule.thoiGian}',
                        '${escapeHtml(schedule.diaDiem)}',
                        '${escapeHtml(schedule.taiLieu || "")}')">
                    <div>
                        <i class="bi bi-calendar-event me-2"></i>
                        <strong>${schedule.tieuDe}</strong><br>
                        <small class="text-secondary">${new Date(schedule.thoiGian).toLocaleString()}</small><br>
                        ${isPast ? '<small class="text-danger fst-italic">Đã kết thúc</small>' : ''}
                    </div>
                </div>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

function renderPaginationControls() {
    const totalPages = Math.ceil(fullScheduleData.length / pageSize);
    const paginationContainer = document.getElementById("pagination");
    paginationContainer.innerHTML = "";

    for (let i = 1; i <= totalPages; i++) {
        const btn = document.createElement("button");
        btn.innerText = i;
        btn.className = `btn btn-sm ${i === currentPage ? 'btn-primary' : 'btn-outline-primary'} mx-1`;
        btn.onclick = () => {
            currentPage = i;
            renderSchedulePage(currentPage);
            renderPaginationControls();
        };
        paginationContainer.appendChild(btn);
    }
}

function escapeHtml(unsafe) {
    if (!unsafe) return "";
    return unsafe
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}


function showScheduleDetail(maLich, tieuDe, noiDung, thoiGian, diaDiem, taiLieu) {
    currentMaLich = maLich;
    currentTieuDe = tieuDe;
    currentNoiDung = noiDung;
    currentThoiGian = thoiGian;
    currentDiaDiem = diaDiem;
    currentTaiLieu = taiLieu;
    const isPast = new Date(thoiGian) < new Date(); // kiểm tra đã kết thúc hay chưa
    const taiLieuHtml = taiLieu
        ? `<p><a href="https://localhost:7085${taiLieu}" target="_blank">📄 Tài liệu đính kèm</a></p>`
        : "";
    const detailContainer = document.getElementById("lichChiTiet");
    detailContainer.innerHTML = `
    <div class="card p-3">
      <h5>${tieuDe}</h5>
      <p><strong>Địa Điểm:</strong> ${diaDiem}</p>
      <p><strong>Nội dung:</strong> ${noiDung}</p>
      <p><strong>Thời gian:</strong> ${new Date(thoiGian).toLocaleString()}</p>
      ${taiLieuHtml}
      ${isPast ? '<p class="text-danger fst-italic">Đã kết thúc</p>' : ''}
      <hr>
      ${!isPast ? `<button class="btn btn-danger mt-2" onclick="xacNhanXoaLich('${maLich}')">Xóa lịch công tác</button>` : ''}
      <hr>
      ${!isPast ? `
        <h6>Thêm người tham gia</h6>
        <form id="formThemNguoiThamGia" onsubmit="themNguoiThamGia(event, '${maLich}')">
          <div class="mb-3">
            <select id="nguoiDungSelect" style="width: 100%;" placeholder="Chọn hoặc tìm người dùng"></select>
          </div>
          <button type="submit" class="btn btn-primary">Thêm</button>
        </form>
        <hr>
      ` : ''}
      <h6>Danh sách người tham gia</h6>
      <ul id="danhSachNguoiThamGia" class="list-group"></ul>
    </div>
  `;

    if (!isPast) {
  const token = localStorage.getItem("token"); // hoặc nơi bạn đang lưu token

  fetch("https://localhost:7085/api/NguoiDung/danhsachvoima", {
    headers: {
      "Authorization": `Bearer ${token}`,
      "Accept": "application/json"
    }
  })
    .then(res => {
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }
      return res.json();
    })
    .then(data => {
      const users = data.$values || [];
      const options = users.map(nd => ({
        id: nd.maNguoiDung,
        text: `${nd.hoTen}`
      }));

      $('#nguoiDungSelect').select2({
        data: options,
        placeholder: "Chọn hoặc tìm người dùng",
        allowClear: true
      });
    })
    .catch(err => {
      console.error("Lỗi khi tải danh sách người dùng:", err);
    });
}


    // Load danh sách người tham gia
    fetch(`https://localhost:7085/api/LichCongTac/danhsachthamgia/${maLich}`)
        .then(res => res.json())
        .then(data => {
            const listContainer = document.getElementById("danhSachNguoiThamGia");
            listContainer.innerHTML = "";

            // Kiểm tra nếu có message trả về
            if (data.message) {
                listContainer.innerHTML = `<li class="list-group-item">${data.message}</li>`;
                return;
            }

            // Trích xuất mảng người tham gia
            const participants = data.$values || [];

            if (participants.length === 0) {
                listContainer.innerHTML = `<li class="list-group-item">Chưa có người tham gia</li>`;
                return;
            }

            participants.forEach(p => {
                const li = document.createElement("li");
                li.className = "list-group-item d-flex justify-content-between align-items-center";

                const nameSpan = document.createElement("span");
                nameSpan.textContent = p.hoTen + " ";
                li.appendChild(nameSpan);

                const badge = document.createElement("span");
                li.appendChild(badge);

                // Nếu chưa kết thúc và trạng thái != true => cho phép xóa
                if (!isPast) {
                    const btnXoa = document.createElement("button");
                    btnXoa.className = "btn btn-sm btn-danger ms-2";
                    btnXoa.textContent = "Xóa";
                    btnXoa.onclick = () => {
                        showConfirmDeleteModal(p.hoTen, () => {
                            fetch(`https://localhost:7085/api/LichCongTac/xoanguoithamgia`, {
                                method: "POST",
                                headers: {
                                    "Content-Type": "application/json"
                                },
                                body: JSON.stringify({
                                    MaLichCongTac: maLich,
                                    MaNguoiDung: p.maNguoiDung
                                })
                            })
                                .then(res => {
                                    if (!res.ok) throw new Error("Xóa thất bại");
                                    return res.json();
                                })
                                .then(() => {
                                    showScheduleDetail(maLich, currentTieuDe, currentNoiDung, currentThoiGian, currentDiaDiem, currentTaiLieu);
                                })
                                .catch(err => {
                                    alert("Lỗi: " + err.message);
                                });
                        });
                    };
                    li.appendChild(btnXoa);
                }

                listContainer.appendChild(li);
            });
        })
        .catch(err => {
            console.error("Lỗi khi lấy danh sách người tham gia:", err);
        });
}


function showConfirmDeleteModal(hoTen, callback) {
    document.getElementById("tenNguoiDungXoa").textContent = hoTen;

    const modal = new bootstrap.Modal(document.getElementById("modalXacNhanXoa"));
    modal.show();

    const btnXacNhan = document.getElementById("btnXacNhanXoa");

    // Gỡ sự kiện cũ (nếu có) trước khi gán lại
    const newButton = btnXacNhan.cloneNode(true);
    btnXacNhan.parentNode.replaceChild(newButton, btnXacNhan);

    newButton.onclick = () => {
        modal.hide();
        callback();
    };
}



let selectedScheduleIdToDelete = null;

// Hiển thị modal xác nhận
function confirmDelete(maLichCongTac) {
    selectedScheduleIdToDelete = maLichCongTac;
    const modal = new bootstrap.Modal(document.getElementById('confirmDeleteModal'));
    modal.show();
}

function xacNhanXoaLich(maLich) {
    document.getElementById("tenNguoiDungXoa").textContent = "lịch công tác này";

    const modal = new bootstrap.Modal(document.getElementById("modalXacNhanXoa"));
    modal.show();

    const btnXacNhan = document.getElementById("btnXacNhanXoa");

    // Gỡ sự kiện cũ
    const newButton = btnXacNhan.cloneNode(true);
    btnXacNhan.parentNode.replaceChild(newButton, btnXacNhan);

    newButton.onclick = () => {
        modal.hide();

        fetch(`https://localhost:7085/api/LichCongTac/xoa/${maLich}`, {
            method: "DELETE"
        })
            .then(async res => {
                const data = await res.json();
                if (!res.ok) throw new Error(data.message || "Xóa lịch công tác thất bại");
                return data;
            })
            .then(() => {
                showMessageModal("Đã xóa lịch công tác");
                if (typeof loadScheduleData === "function") loadScheduleData();
                document.getElementById("lichChiTiet").innerHTML = "";
            })
            .catch(err => {
                showMessageModal("Lỗi khi xóa: " + err.message);
            });

    };
}

window.addEventListener("DOMContentLoaded", () => {
    const input = document.getElementById("thoiGian");
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());

    input.min = now.toISOString().slice(0, 16); // Định dạng yyyy-MM-ddTHH:mm
});

// Load danh sách lịch công tác khi trang được tải
window.onload = loadScheduleData;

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



// Các chức năng khác như Logout, Sidebar toggle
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
