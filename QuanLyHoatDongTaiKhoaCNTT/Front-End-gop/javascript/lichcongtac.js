let lichCongTacData = [];

document.querySelectorAll('input[name="loaiLich"]').forEach((radio) => {
  radio.addEventListener("change", async () => {
    const selectedValue = document.querySelector(
      'input[name="loaiLich"]:checked'
    ).value;
    if (selectedValue === "Lịch công tác phòng ban") {
      await loadTatCaLichCongTacPhongBan(); // gọi API toàn bộ lịch phòng ban
    } else if (selectedValue === "Lịch công tác cá nhân") {
      await loadLichCongTacTheoNguoiDung(); // gọi API lịch cá nhân theo người dùng
    }
  });
});
async function loadTatCaLichCongTacPhongBan() {
  try {
    const res = await fetch(
      "https://localhost:7085/api/LichCongTac/LayTatCaLichNguoiDung"
    );
    const data = await res.json();
    lichCongTacData = data.$values || [];
    renderLichCongTac();
  } catch (error) {
    console.error("Lỗi khi tải lịch công tác phòng ban:", error);
  }
}

function loadLichCongTacTheoNguoiDung() {
  const maNguoiDung = getUserIdFromToken();
  if (!maNguoiDung) {
    document.getElementById(
      "lichCongTacNguoiDung"
    ).innerHTML = `<p class="text-danger">Không thể xác định người dùng.</p>`;
    return;
  }

  fetch(`https://localhost:7085/api/LichCongTac/nguoidung/${maNguoiDung}`)
    .then((res) => res.json())
    .then((data) => {
      lichCongTacData = data.$values || [];
      renderLichCongTac();
    })
    .catch((err) => {
      console.error("Lỗi khi tải lịch:", err);
      document.getElementById(
        "lichCongTacNguoiDung"
      ).innerHTML = `<p class="text-danger">Không thể tải lịch công tác.</p>`;
    });
}

function renderLichCongTac() {
  const container = document.getElementById("lichCongTacNguoiDung");
  container.innerHTML = "";

  const daysOfWeek = getDaysOfWeek(selectedYear, selectedWeek);

  // Bước 1: Gộp lichCongTacData theo maLichCongTac
  const lichMap = new Map();

  lichCongTacData.forEach((lich) => {
    if (!lichMap.has(lich.maLichCongTac)) {
      // Tạo bản ghi mới
      lichMap.set(lich.maLichCongTac, {
        ...lich,
        danhSachTenNguoiThamGia: {
          $values: [...(lich.danhSachTenNguoiThamGia?.$values || [])],
        },
      });
    } else {
      // Nếu đã có, chỉ cần nối thêm danh sách người tham gia (để tránh trùng lặp bạn có thể dùng Set)
      const existing = lichMap.get(lich.maLichCongTac);
      const existingSet = new Set(existing.danhSachTenNguoiThamGia.$values);
      (lich.danhSachTenNguoiThamGia?.$values || []).forEach((name) =>
        existingSet.add(name)
      );
      existing.danhSachTenNguoiThamGia.$values = Array.from(existingSet);
    }
  });

  // Chuyển map về mảng
  const mergedLichCongTacData = Array.from(lichMap.values());

  let tableHTML = `
    <table class="table table-bordered align-middle">
      <thead style="background-color: #007bff; color: white;" class="text-center">
        <tr>
          <th>Ngày</th>
          <th>Giờ</th>
          <th>Tiêu đề</th>
          <th>Địa điểm</th>
          <th>Người chủ trì</th>
          <th>Người tham dự</th>
          <th>Tài liệu đính kèm</th>
        </tr>
      </thead>
      <tbody class="table-group-divider">
  `;

  daysOfWeek.forEach((date) => {
    // Lấy danh sách lịch trong ngày sau khi gộp
    const lichTrongNgay = mergedLichCongTacData.filter((lich) => {
      const lichDate = new Date(lich.thoiGian);
      return (
        lichDate.getFullYear() === date.getFullYear() &&
        lichDate.getMonth() === date.getMonth() &&
        lichDate.getDate() === date.getDate()
      );
    });

    if (lichTrongNgay.length === 0) {
      const thu = [
        "Chủ Nhật",
        "Thứ Hai",
        "Thứ Ba",
        "Thứ Tư",
        "Thứ Năm",
        "Thứ Sáu",
        "Thứ Bảy",
      ][date.getDay()];
      const ngay = date.getDate().toString().padStart(2, "0");
      const thang = (date.getMonth() + 1).toString().padStart(2, "0");
      const nam = date.getFullYear();
      const formattedDate = `${thu}, ${ngay}/${thang}/${nam}`;

      tableHTML += `
        <tr class="table-light">
          <td class="text-center">${formattedDate}</td>
          <td colspan="6" class="text-center text-muted">Không có lịch</td>
        </tr>
      `;
    } else {
      // Sort theo giờ
      lichTrongNgay.forEach((lich, index) => {
        const thoiGian = new Date(lich.thoiGian);
        const gio = thoiGian.toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        });

        const thu = [
          "Chủ Nhật",
          "Thứ Hai",
          "Thứ Ba",
          "Thứ Tư",
          "Thứ Năm",
          "Thứ Sáu",
          "Thứ Bảy",
        ][thoiGian.getDay()];
        const ngay = `${thoiGian.getDate().toString().padStart(2, "0")}/${(
          thoiGian.getMonth() + 1
        )
          .toString()
          .padStart(2, "0")}/${thoiGian.getFullYear()}`;

        const isBold = lich.trangThai == false;
        const daKetThuc = thoiGian < new Date();
        const prefixMoi = isBold
          ? `<span class="text-danger fw-bold">(Mới) </span>`
          : "";

        const ngayDayText = `${thu}, ${ngay}`;
        const ngayHienThi = daKetThuc
          ? `${ngayDayText} <span class="text-danger">(Đã kết thúc)</span>`
          : ngayDayText;

        const danhSach = Array.isArray(lich.danhSachTenNguoiThamGia?.$values)
          ? lich.danhSachTenNguoiThamGia.$values
          : [];


        const tenNguoiDung = getUserNameFromToken(); // Bạn cần hàm này để lấy tên người dùng từ token
        const danhSachArr = danhSach.map(name => name.trim());
        const isThamGia = danhSachArr.includes(tenNguoiDung);
        // Tạo HTML có highlight
        let danhSachText = "Không có";
        if (danhSachArr.length > 0) {
          danhSachText = danhSachArr
            .map((ten) => {
              return ten === tenNguoiDung
                ? `<span class="text-danger fw-bold">${ten}</span>`
                : ten;
            })
            .join(", ");
        }
        const rowClass = isThamGia ? "bg-info-light" : "bg-warning-light";

        const rowspan = lichTrongNgay.length;
        tableHTML += `
    <tr class="lich-item " data-lich='${JSON.stringify(
          lich
        )}' style="cursor: pointer;">
      ${index === 0
            ? `<td class="text-center ${isBold ? "fw-bold" : ""
            }" rowspan="${rowspan}">${ngayHienThi}</td>`
            : ""
          }
      <td class="text-center ${isBold ? "fw-bold" : ""}">${gio}</td>
      <td class="${isBold ? "fw-bold" : ""} ${rowClass}">
  ${isThamGia ? prefixMoi : ""} ${lich.tieuDe}
</td>
      <td class="${isBold ? "fw-bold" : ""}">${lich.diaDiem}</td>
      <td class="${isBold ? "fw-bold" : ""}">${lich.tenNguoiGiao || "Không rõ"
          }</td>
      <td class="${isBold ? "fw-bold" : ""}">${danhSachText}</td>
     <td class="${isBold ? "fw-bold" : ""}">
    ${isThamGia && lich.taiLieu ? `📎 <a href="https://localhost:7085${lich.taiLieu}" target="_blank">Tài liệu đính kèm</a>` : ""}
  </td>

    </tr>
  `;
      });
    }
  });

  tableHTML += "</tbody></table>";
  container.innerHTML = tableHTML;

  // Gán sự kiện click
  document.querySelectorAll(".lich-item").forEach((row) => {
    row.addEventListener("click", async () => {
      const lich = JSON.parse(row.getAttribute("data-lich"));

      if (lich.trangThai === false) {
        const maNguoiDung = getUserIdFromToken();
        if (!maNguoiDung) {
          console.warn("Không lấy được mã người dùng từ token");
          return;
        }

        try {
          const response = await fetch(
            "https://localhost:7085/api/LichCongTac/danh-dau-doc",
            {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                maLichCongTac: lich.maLichCongTac,
                maNguoiDung: maNguoiDung,
              }),
            }
          );

          if (response.ok) {
            const index = lichCongTacData.findIndex(
              (item) => item.maLichCongTac === lich.maLichCongTac
            );
            if (index !== -1) lichCongTacData[index].trangThai = true;
            renderLichCongTac();
          } else {
            console.error("Cập nhật trạng thái thất bại");
          }
        } catch (error) {
          console.error("Lỗi cập nhật trạng thái:", error);
        }
      }

      // Hiển thị dữ liệu lên modal
      document.getElementById("modalTieuDe").textContent = lich.tieuDe;
      document.getElementById("modalNoiDung").textContent = lich.noiDung;
      document.getElementById("modalThoiGian").textContent = new Date(
        lich.thoiGian
      ).toLocaleString();
      document.getElementById("modalDiaDiem").textContent = lich.diaDiem;
      document.getElementById("modalNguoiChuTri").textContent =
        lich.tenNguoiGiao || "Không rõ";
      document.getElementById("modalNguoiThamDu").textContent = Array.isArray(
        lich.danhSachTenNguoiThamGia?.$values
      )
        ? lich.danhSachTenNguoiThamGia.$values.join(", ")
        : "Không có";

      // Lấy tên người dùng hiện tại
      const tenNguoiDung = getUserNameFromToken();

      // Lấy danh sách người tham gia
      const danhSach = Array.isArray(lich.danhSachTenNguoiThamGia?.$values)
        ? lich.danhSachTenNguoiThamGia.$values.map(name => name.trim())
        : [];

      // Kiểm tra người dùng có trong danh sách người tham gia không
      const isThamGia = danhSach.includes(tenNguoiDung);

      // Hiển thị tài liệu nếu có tài liệu và người dùng tham gia
      const taiLieuContainer = document.getElementById("modalTaiLieuContainer");
      const taiLieuLink = document.getElementById("modalTaiLieuLink");
      if (lich.taiLieu && lich.taiLieu.trim() !== "" && isThamGia) {
        taiLieuLink.href = "https://localhost:7085" + lich.taiLieu;
        taiLieuLink.textContent = "Tài liệu đính kèm";
        taiLieuContainer.style.display = "block";
      } else {
        taiLieuContainer.style.display = "none";
        taiLieuLink.href = "#";
        taiLieuLink.textContent = "";
      }


      const myModal = new bootstrap.Modal(document.getElementById("lichModal"));
      myModal.show();
    });
  });
}

// Hàm lấy 7 ngày trong tuần theo năm và tuần số
function getDaysOfWeek(year, week) {
  const simple = new Date(year, 0, 1 + (week - 1) * 7);
  const dow = simple.getDay();
  const ISOweekStart = simple;
  if (dow <= 4) ISOweekStart.setDate(simple.getDate() - simple.getDay() + 1);
  else ISOweekStart.setDate(simple.getDate() + 8 - simple.getDay());

  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(ISOweekStart);
    d.setDate(ISOweekStart.getDate() + i);
    return d;
  });
}

let selectedYear = new Date().getFullYear();
let selectedWeek = getWeekNumber(new Date())[1];

function chonTuanHienTai() {
  const today = new Date();
  selectedYear = today.getFullYear();
  selectedWeek = getWeekNumber(today)[1];

  document.getElementById("selectYear").value = selectedYear;
  updateWeeks(selectedYear);
  document.getElementById("selectWeek").value = selectedWeek;

  renderLichCongTac();
}

function diChuyenTuan(step) {
  selectedWeek += step;
  const totalWeeks = getWeeksInYear(selectedYear);

  if (selectedWeek > totalWeeks) {
    selectedWeek = 1;
    selectedYear++;
  } else if (selectedWeek < 1) {
    selectedYear--;
    selectedWeek = getWeeksInYear(selectedYear);
  }

  document.getElementById("selectYear").value = selectedYear;
  updateWeeks(selectedYear); // cập nhật options tuần
  document.getElementById("selectWeek").value = selectedWeek;

  renderLichCongTac();
}

document.getElementById("selectYear").addEventListener("change", () => {
  selectedYear = parseInt(document.getElementById("selectYear").value);
  handleLoaiLichChange();
});

document.getElementById("selectWeek").addEventListener("change", () => {
  selectedWeek = parseInt(document.getElementById("selectWeek").value);
  handleLoaiLichChange();
});

function handleLoaiLichChange() {
  const selectedValue = document.querySelector(
    'input[name="loaiLich"]:checked'
  )?.value;

  if (selectedValue === "Lịch công tác phòng ban") {
    loadTatCaLichCongTacPhongBan();
  } else if (selectedValue === "Lịch công tác cá nhân") {
    loadLichCongTacTheoNguoiDung();
  } else {
    console.warn("Không xác định được loại lịch");
  }
}

function hienThiModalThongBao(tieuDe, noiDung) {
  document.getElementById("thongBaoModalLabel").textContent = tieuDe;
  document.getElementById("thongBaoModalContent").innerHTML = noiDung;

  const modal = new bootstrap.Modal(document.getElementById("thongBaoModal"));
  modal.show();
}

document.addEventListener("DOMContentLoaded", () => {
  selectedYear = new Date().getFullYear();
  selectedWeek = getWeekNumber(new Date())[1];
  initYearAndWeekSelect();
  handleLoaiLichChange();
});

document.querySelectorAll('input[name="loaiLich"]').forEach((radio) => {
  radio.addEventListener("change", handleLoaiLichChange);
});

function initYearAndWeekSelect() {
  const yearSelect = document.getElementById("selectYear");
  const weekSelect = document.getElementById("selectWeek");
  const currentYear = new Date().getFullYear();

  // Tạo dropdown năm từ 2020 đến năm hiện tại + 1
  for (let y = 2020; y <= currentYear + 1; y++) {
    yearSelect.innerHTML += `<option value="${y}">${y}</option>`;
  }

  // Chọn mặc định là năm hiện tại
  yearSelect.value = currentYear;

  // Cập nhật dropdown tuần tương ứng với năm hiện tại
  updateWeeks(currentYear);

  // Sự kiện khi thay đổi năm
  yearSelect.addEventListener("change", () => {
    const selectedYear = parseInt(yearSelect.value);
    updateWeeks(selectedYear); // Cập nhật lại số tuần
    handleLoaiLichChange(); // Gọi lại hàm xử lý theo radio được chọn
  });

  // Sự kiện khi thay đổi tuần
  weekSelect.addEventListener("change", () => {
    handleLoaiLichChange(); // Gọi lại hàm xử lý theo radio được chọn
  });
}

// Hàm cập nhật danh sách tuần trong năm
function updateWeeks(year) {
  const weekSelect = document.getElementById("selectWeek");
  weekSelect.innerHTML = "";
  const totalWeeks = getWeeksInYear(year);
  for (let i = 1; i <= totalWeeks; i++) {
    const { start, end } = getDateRangeOfWeek(i, year);
    weekSelect.innerHTML += `<option value="${i}">Tuần ${i} (${formatDate(
      start
    )} - ${formatDate(end)})</option>`;
  }
}

function getWeeksInYear(year) {
  let date = new Date(year, 0, 1);
  let count = 0;

  while (date.getDay() !== 1) {
    date.setDate(date.getDate() + 1);
  }

  while (date.getFullYear() === year) {
    count++;
    date.setDate(date.getDate() + 7);
  }

  return count;
}

function getWeekNumber(d) {
  const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dayNum = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((date - yearStart) / 86400000 + 1) / 7);
  return [date.getUTCFullYear(), weekNo];
}

function getDateRangeOfWeek(weekNo, year) {
  const simple = new Date(year, 0, 1 + (weekNo - 1) * 7);
  const dayOfWeek = simple.getDay();
  const ISOweekStart = new Date(simple);
  if (dayOfWeek <= 4)
    ISOweekStart.setDate(simple.getDate() - simple.getDay() + 1);
  else ISOweekStart.setDate(simple.getDate() + 8 - simple.getDay());

  const ISOweekEnd = new Date(ISOweekStart);
  ISOweekEnd.setDate(ISOweekStart.getDate() + 6);
  return { start: ISOweekStart, end: ISOweekEnd };
}

function formatDate(d) {
  return `${d.getDate().toString().padStart(2, "0")}/${(d.getMonth() + 1)
    .toString()
    .padStart(2, "0")}/${d.getFullYear()}`;
}

function b64DecodeUnicode(str) {
  // Giải mã base64 + decode UTF-8
  return decodeURIComponent(
    atob(str)
      .split("")
      .map(function (c) {
        return "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2);
      })
      .join("")
  );
}

function getUserNameFromToken() {
  const token = localStorage.getItem("token");
  if (!token) return null;

  try {
    const payloadBase64 = token.split(".")[1];
    const payloadJson = b64DecodeUnicode(payloadBase64);
    const payload = JSON.parse(payloadJson);

    // Lấy đúng tên theo key đầy đủ
    return (
      payload["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name"] ||
      null
    );
  } catch (e) {
    console.error("Lỗi khi giải mã token:", e);
    return null;
  }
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

document.querySelectorAll('.has-submenu').forEach(item => {
  const toggleLink = item.querySelector('a');

  toggleLink.addEventListener('click', (e) => {
    e.preventDefault(); // Ngăn không cho chuyển trang nếu có href="#"
    
    // Kiểm tra submenu có tồn tại không
    const submenu = item.querySelector('.submenu');
    if (!submenu) return;

    // Toggle class active
    item.classList.toggle('active');
  });
});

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
