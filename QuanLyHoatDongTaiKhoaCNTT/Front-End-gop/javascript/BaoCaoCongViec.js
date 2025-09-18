        // Khởi tạo biến toàn cục
let tasks = [];
let progressReports = [];

// Hàm gọi API với xử lý lỗi
async function callApi(method, url, data = null) {
    try {
        const options = {
            method: method,
            headers: {
                'Accept': '*/*'
            }
        };
        if (data) {
            options.headers['Content-Type'] = 'application/json';
            options.body = JSON.stringify(data);
        }
        const response = await fetch(url, options);
        if (!response.ok) {
            let errorMessage = 'Lỗi không xác định';
            try {
                const errorData = await response.json();
                errorMessage = errorData.message || response.statusText;
            } catch {
                errorMessage = response.statusText || `HTTP ${response.status}`;
            }
            throw new Error(errorMessage);
        }
        const contentType = response.headers.get('content-type');
        if (!contentType || !contentType.includes('application/json')) {
            return {};
        }
        return await response.json();
    } catch (error) {
        console.error(`Error in ${method} ${url}:`, error);
        throw error;
    }
}

// Hàm lấy danh sách công việc
async function fetchTasks() {
    try {
        const maNguoiDung = 'ND0002'; // Thay bằng mã người dùng hiện tại (lấy từ session/auth)
        const url = `https://localhost:7085/api/CongViec/danh-sach?maNguoiThucHien=${maNguoiDung}`;
        const response = await callApi('GET', url);
        tasks = response.$values || response;
        renderTaskList();
    } catch (error) {
        alert('Lỗi khi lấy danh sách công việc: ' + error.message);
    }
}

// Hàm lấy chi tiết công việc
async function fetchTaskDetails(taskId) {
    try {
        const url = `https://localhost:7085/api/CongViec/chi-tiet/${taskId}`;
        const task = await callApi('GET', url);
        return task;
    } catch (error) {
        throw error;
    }
}

// Hàm lấy lịch sử báo cáo tiến độ
async function fetchProgressHistory(taskId) {
    try {
        const url = `https://localhost:7085/api/CongViec/bao-cao-tien-do/${taskId}`;
        const response = await callApi('GET', url);
        return response.$values || response;
    } catch (error) {
        throw error;
    }
}

// Hàm hiển thị danh sách công việc
function renderTaskList() {
    const taskList = document.getElementById('task-list');
    if (!taskList) {
        console.error('Element with ID "task-list" not found.');
        return;
    }
    taskList.innerHTML = '';
    tasks.forEach(task => {
        const taskItem = document.createElement('div');
        taskItem.className = 'task-item p-3 border rounded-md cursor-pointer';
        taskItem.dataset.taskId = task.maCongViec;
        taskItem.innerHTML = `
            <h3 class="text-lg font-medium text-gray-800">${task.tieuDe}</h3>
            <p class="text-sm text-gray-600">${task.moTa}</p>
            <p class="text-xs text-gray-500">Người thực hiện: ${task.nguoiThucHienND?.$values?.map(u => u.hoTen).join(', ') || task.nguoiThucHien}</p>
        `;
        taskItem.addEventListener('click', () => selectTask(task.maCongViec));
        taskList.appendChild(taskItem);
    });
}

// Hàm chọn công việc và hiển thị chi tiết
async function selectTask(taskId) {
    try {
        const task = await fetchTaskDetails(taskId);
        if (!task) {
            console.error(`Task with ID ${taskId} not found.`);
            return;
        }
        const taskDetails = document.getElementById('task-details');
        if (!taskDetails) {
            console.error('Element with ID "task-details" not found.');
            return;
        }
        taskDetails.innerHTML = `
            <h3 class="text-lg font-medium text-gray-800">${task.tieuDe}</h3>
            <p class="text-sm text-gray-600">${task.moTa}</p>
            <p class="text-sm text-gray-600">Người giao: ${task.nguoiGiaoND ? task.nguoiGiaoND.hoTen : task.nguoiGiao}</p>
            <p class="text-sm text-gray-600">Người thực hiện: ${task.nguoiThucHienND?.$values?.map(u => u.hoTen).join(', ') || task.nguoiThucHien}</p>
            <p class="text-sm text-gray-600">Ngày giao: ${task.ngayGiao}</p>
        `;
        document.querySelectorAll('.task-item').forEach(item => {
            item.classList.remove('task-selected');
            if (item.dataset.taskId === taskId) {
                item.classList.add('task-selected');
            }
        });
        progressReports = await fetchProgressHistory(taskId);
        renderProgressHistory(taskId);
        const progressForm = document.getElementById('progress-form');
        if (progressForm) {
            progressForm.dataset.taskId = taskId;
            const percentageInput = document.getElementById('progress-percentage');
            const percentageDisplay = document.getElementById('percentage-display');
            percentageInput.value = 0;
            percentageDisplay.textContent = '0%';
        } else {
            console.error('Element with ID "progress-form" not found.');
        }
    } catch (error) {
        alert('Lỗi khi lấy chi tiết công việc: ' + error.message);
    }
}

// Hàm hiển thị lịch sử báo cáo tiến độ
function renderProgressHistory(taskId) {
    const progressList = document.getElementById('progress-list');
    if (!progressList) {
        console.error('Element with ID "progress-list" not found.');
        return;
    }
    progressList.innerHTML = '';
    const reports = progressReports.filter(r => r.maCongViec === taskId);
    if (reports.length === 0) {
        progressList.innerHTML = '<p class="text-gray-500 italic">Chưa có báo cáo tiến độ nào.</p>';
        return;
    }
    reports.forEach(report => {
        const reportItem = document.createElement('div');
        reportItem.className = 'p-3 border rounded-md';
        reportItem.innerHTML = `
            <p class="text-sm text-gray-600">Trạng thái: ${report.trangThai ? 'Hoàn Thành' : 'Đang Tiến Hành'}</p>
            <p class="text-sm text-gray-600">Phần trăm hoàn thành: ${report.phanTramHoanThanh}%</p>
            <p class="text-sm text-gray-600">Ghi chú: ${report.tienDo}</p>
            <p class="text-sm text-gray-600">Giai đoạn: ${report.giaiDoan}</p>
            <p class="text-sm text-gray-600">${report.duongDanFile ? `Tệp đính kèm: ${report.duongDanFile}` : 'Không có tệp đính kèm'}</p>
            <p class="text-xs text-gray-500">Mã báo cáo: ${report.maChiTietCongViec}</p>
        `;
        progressList.appendChild(reportItem);
    });
}

// Hàm xử lý gửi báo cáo tiến độ
async function handleProgressSubmit(event) {
    event.preventDefault();
    const taskId = event.target.dataset.taskId;
    if (!taskId) {
        alert('Vui lòng chọn một công việc trước.');
        return;
    }
    const status = document.getElementById('progress-status').value === '1';
    const percentage = parseInt(document.getElementById('progress-percentage').value);
    const notes = document.getElementById('progress-notes').value.trim();
    const phase = document.getElementById('progress-phase').value.trim();
    const fileInput = document.getElementById('progress-file');
    const file = fileInput.files[0];
    if (!notes) {
        alert('Vui lòng nhập ghi chú tiến độ.');
        return;
    }
    if (!phase) {
        alert('Vui lòng nhập giai đoạn.');
        return;
    }
    if (isNaN(percentage) || percentage < 0 || percentage > 100) {
        alert('Phần trăm hoàn thành phải từ 0 đến 100.');
        return;
    }
    if (status && percentage !== 100) {
        alert('Trạng thái "Hoàn Thành" yêu cầu phần trăm hoàn thành phải là 100%.');
        return;
    }
    if (!status && percentage === 100) {
        alert('Trạng thái "Đang Tiến Hành" không thể có phần trăm hoàn thành 100%.');
        return;
    }
    try {
        const data = {
            maCongViec: taskId,
            trangThai: status,
            tienDo: notes,
            phanTramHoanThanh: percentage,
            duongDanFile: file ? file.name : null, // Giả định backend lưu tệp
            giaiDoan: phase
        };
        const result = await callApi('POST', 'https://localhost:7085/api/CongViec/bao-cao-tien-do', data);
        alert(result.message);
        event.target.reset();
        document.getElementById('progress-percentage').value = 0;
        document.getElementById('percentage-display').textContent = '0%';
        progressReports = await fetchProgressHistory(taskId);
        renderProgressHistory(taskId);
    } catch (error) {
        alert('Lỗi khi gửi báo cáo tiến độ: ' + error.message);
    }
}

// Khởi tạo trang
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM fully loaded. Initializing page...');
    if (!document.getElementById('task-details')) {
        console.error('Critical element "task-details" is missing from the DOM.');
    }
    if (!document.getElementById('task-list')) {
        console.error('Critical element "task-list" is missing from the DOM.');
    }
    fetchTasks();
    const progressForm = document.getElementById('progress-form');
    if (progressForm) {
        progressForm.addEventListener('submit', handleProgressSubmit);
    } else {
        console.error('Element with ID "progress-form" not found.');
    }
    const percentageInput = document.getElementById('progress-percentage');
    const percentageDisplay = document.getElementById('percentage-display');
    if (percentageInput && percentageDisplay) {
        percentageInput.addEventListener('input', () => {
            percentageDisplay.textContent = `${percentageInput.value}%`;
        });
    } else {
        console.error('Percentage input or display element not found.');
    }
});