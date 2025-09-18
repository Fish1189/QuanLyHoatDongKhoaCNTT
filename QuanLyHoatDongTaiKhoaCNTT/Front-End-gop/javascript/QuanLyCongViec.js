
        // Khởi tạo biến toàn cục
let tasks = [];
let users = [];
let taskDetailsCache = {};
let progressReportsCache = {};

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
        return await response.json();
    } catch (error) {
        console.error(`Error in ${method} ${url}:`, error);
        throw error;
    }
}

// Hàm lấy danh sách công việc
async function fetchTasks(filters = {}) {
    try {
        const params = new URLSearchParams();
        if (filters.department) {
            const url = `https://localhost:7085/api/CongViec/bo-mon/${filters.department}`;
            const response = await callApi('GET', url);
            let fetchedTasks = Array.isArray(response) ? response : response.$values || response;

            // Client-side filtering for status and search
            if (filters.status || filters.search) {
                fetchedTasks = fetchedTasks.filter(task => {
                    let statusMatch = true;
                    if (filters.status) {
                        const reports = progressReportsCache[task.maCongViec] || [];
                        const status = reports.length 
                            ? reports[0].trangThai ? 'completed' : 'inProgress'
                            : 'noReport';
                        statusMatch = filters.status === status;
                    }
                    let searchMatch = true;
                    if (filters.search) {
                        const searchLower = filters.search.toLowerCase();
                        searchMatch = task.tieuDe.toLowerCase().includes(searchLower) || 
                                     task.moTa.toLowerCase().includes(searchLower);
                    }
                    return statusMatch && searchMatch;
                });
            }
            tasks = fetchedTasks;
            return tasks;
        } else {
            const url = `https://localhost:7085/api/CongViec/danh-sach`;
            const response = await callApi('GET', url);
            let fetchedTasks = Array.isArray(response) ? response : response.$values || response;

            // Client-side filtering for status and search
            if (filters.status || filters.search) {
                fetchedTasks = fetchedTasks.filter(task => {
                    let statusMatch = true;
                    if (filters.status) {
                        const reports = progressReportsCache[task.maCongViec] || [];
                        const status = reports.length 
                            ? reports[0].trangThai ? 'completed' : 'inProgress'
                            : 'noReport';
                        statusMatch = filters.status === status;
                    }
                    let searchMatch = true;
                    if (filters.search) {
                        const searchLower = filters.search.toLowerCase();
                        searchMatch = task.tieuDe.toLowerCase().includes(searchLower) || 
                                     task.moTa.toLowerCase().includes(searchLower);
                    }
                    return statusMatch && searchMatch;
                });
            }
            tasks = fetchedTasks;
            return tasks;
        }
    } catch (error) {
        console.error('Lỗi khi lấy danh sách công việc:', error);
        return [];
    }
}

// Hàm lấy danh sách người dùng
async function fetchUsers() {
    try {
        const url = 'https://localhost:7085/api/TaiKhoan/danh-sach';
        const response = await callApi('GET', url);
        users = response || [];
        return users;
    } catch (error) {
        console.error('Lỗi khi lấy danh sách người dùng:', error);
        return [];
    }
}

// Hàm lấy chi tiết công việc
async function fetchTaskDetails(maCongViec) {
    try {
        if (taskDetailsCache[maCongViec]) {
            return taskDetailsCache[maCongViec];
        }
        const url = `https://localhost:7085/api/CongViec/chi-tiet-day-du/${maCongViec}`;
        const response = await callApi('GET', url);
        taskDetailsCache[maCongViec] = response;
        return response;
    } catch (error) {
        console.error(`Lỗi khi lấy chi tiết công việc ${maCongViec}:`, error);
        return null;
    }
}

// Hàm lấy báo cáo tiến độ
async function fetchProgressReports(maCongViec) {
    try {
        if (progressReportsCache[maCongViec]) {
            return progressReportsCache[maCongViec];
        }
        const url = `https://localhost:7085/api/CongViec/bao-cao-tien-do/${maCongViec}`;
        const response = await callApi('GET', url);
        progressReportsCache[maCongViec] = response || [];
        return response || [];
    } catch (error) {
        console.error(`Lỗi khi lấy báo cáo tiến độ cho ${maCongViec}:`, error);
        return [];
    }
}

// Hàm hiển thị bảng công việc
async function renderTaskTable(filteredTasks) {
    const tableBody = document.getElementById('task-table-body');
    tableBody.innerHTML = '';
    for (const task of filteredTasks) {
        const assignees = task.nguoiThucHienND?.map(u => u.hoTen).filter(name => name).join(', ') || 'Chưa phân công';
        const reports = await fetchProgressReports(task.maCongViec);
        const status = reports.length 
            ? reports[0].trangThai ? 'Hoàn Thành' : 'Đang Tiến Hành'
            : 'Chưa Báo Cáo';
        const row = document.createElement('tr');
        row.innerHTML = `
            <td class="px-4 py-2 border-t">${task.maCongViec}</td>
            <td class="px-4 py-2 border-t">${task.tieuDe}</td>
            <td class="px-4 py-2 border-t">${assignees}</td>
            <td class="px-4 py-2 border-t">${status}</td>
            <td class="px-4 py-2 border-t">
                <div class="action-buttons">
                    <button class="button bg-blue-600 text-white hover:bg-blue-700 text-xs px-3 py-1" onclick="viewTaskDetails('${task.maCongViec}')">Xem</button>
                    <button class="button bg-green-600 text-white hover:bg-green-700 text-xs px-3 py-1" onclick="editTask('${task.maCongViec}')">Sửa</button>
                    <button class="button bg-red-600 text-white hover:bg-red-700 text-xs px-3 py-1" onclick="deleteTask('${task.maCongViec}')">Xóa</button>
                </div>
            </td>
        `;
        tableBody.appendChild(row);
    }
}

// Hàm tạo công việc mới
async function createTask(event) {
    event.preventDefault();
    const title = document.getElementById('createTitle').value;
    const description = document.getElementById('createDescription').value;
    const assignDate = document.getElementById('createAssignDate').value;
    const department = document.getElementById('createDepartment').value;
    try {
        const response = await callApi('POST', `https://localhost:7085/api/CongViec/tao-moi?maNguoiGiao=ND0001`, {
            tieuDe: title,
            moTa: description,
            ngayGiao: assignDate,
            maBoMon: department
        });
        alert(response.message);
        toggleModal('createTaskModal');
        document.getElementById('createTaskForm').reset();
        const filters = getFilters();
        tasks = await fetchTasks(filters);
        await renderTaskTable(tasks);
    } catch (error) {
        alert('Lỗi khi tạo công việc: ' + error.message);
    }
}

// Hàm chỉnh sửa công việc
async function editTask(maCongViec) {
    const task = await fetchTaskDetails(maCongViec);
    if (task) {
        document.getElementById('editTaskId').value = task.maCongViec;
        document.getElementById('editTitle').value = task.tieuDe;
        document.getElementById('editDescription').value = task.moTa;
        document.getElementById('editAssignDate').value = task.ngayGiao.split('T')[0];
        document.getElementById('editDepartment').value = task.maBoMon;
        toggleModal('editTaskModal');
    }
}

async function updateTask(event) {
    event.preventDefault();
    const maCongViec = document.getElementById('editTaskId').value;
    const title = document.getElementById('editTitle').value;
    const description = document.getElementById('editDescription').value;
    const assignDate = document.getElementById('editAssignDate').value;
    const department = document.getElementById('editDepartment').value;
    try {
        const response = await callApi('PUT', `https://localhost:7085/api/CongViec/${maCongViec}`, {
            tieuDe: title,
            moTa: description,
            ngayGiao: assignDate,
            maBoMon: department
        });
        alert(response.message);
        toggleModal('editTaskModal');
        document.getElementById('editTaskForm').reset();
        const filters = getFilters();
        tasks = await fetchTasks(filters);
        await renderTaskTable(tasks);
    } catch (error) {
        alert('Lỗi khi cập nhật công việc: ' + error.message);
    }
}

// Hàm xóa công việc
async function deleteTask(maCongViec) {
    if (confirm('Bạn có chắc chắn muốn xóa công việc này?')) {
        try {
            const response = await callApi('DELETE', `https://localhost:7085/api/CongViec/${maCongViec}`);
            alert(response.message);
            const filters = getFilters();
            tasks = await fetchTasks(filters);
            await renderTaskTable(tasks);
        } catch (error) {
            alert('Lỗi khi xóa công việc: ' + error.message);
        }
    }
}

// Hàm xem chi tiết công việc
async function viewTaskDetails(maCongViec) {
    const task = await fetchTaskDetails(maCongViec);
    if (task) {
        document.getElementById('detailTaskId').textContent = task.maCongViec;
        document.getElementById('detailTitle').textContent = task.tieuDe;
        document.getElementById('detailDescription').textContent = task.moTa;
        document.getElementById('detailAssignDate').textContent = task.ngayGiao.split('T')[0];
        document.getElementById('detailAssigner').textContent = task.nguoiGiaoND?.hoTen || task.nguoiGiao;
        document.getElementById('detailAssignees').textContent = task.nguoiThucHienND?.map(u => u.hoTen).join(', ') || 'Chưa phân công';
        document.getElementById('detailDepartment').textContent = 
            task.maBoMon === 'BM001' ? 'Hệ thống thông tin' :
            task.maBoMon === 'BM002' ? 'Mạng máy tính' :
            task.maBoMon === 'BM003' ? 'Công nghệ phần mềm' :
            task.maBoMon === 'BM004' ? 'Khoa học dữ liệu' : task.maBoMon;

        const reports = await fetchProgressReports(maCongViec);
        const reportsDiv = document.getElementById('progressReports');
        reportsDiv.innerHTML = '';
        if (reports.length) {
            reports.forEach(report => {
                const reportDiv = document.createElement('div');
                reportDiv.className = 'progress-report';
                reportDiv.innerHTML = `
                    <p><strong>Mã Báo Cáo:</strong> ${report.maChiTietCongViec}</p>
                    <p><strong>Trạng Thái:</strong> ${report.trangThai ? 'Hoàn Thành' : 'Đang Tiến Hành'}</p>
                    <p><strong>Tiến Độ:</strong> ${report.tienDo}</p>
                    <p><strong>Phần Trăm Hoàn Thành:</strong> ${report.phanTramHoanThanh}%</p>
                    <p><strong>File:</strong> ${report.duongDanFile || 'Không có'}</p>
                    <p><strong>Giai Đoạn:</strong> ${report.giaiDoan}</p>
                `;
                reportsDiv.appendChild(reportDiv);
            });
        } else {
            reportsDiv.innerHTML = '<p class="text-gray-600">Chưa có báo cáo tiến độ.</p>';
        }

        toggleModal('taskDetailsModal');
    }
}

// Hàm lấy bộ lọc từ UI
function getFilters() {
    return {
        department: document.getElementById('filterDepartment').value || null,
        status: document.getElementById('filterStatus').value || null,
        search: document.getElementById('searchInput').value.trim() || null
    };
}

// Khởi tạo trang
document.addEventListener('DOMContentLoaded', async () => {
    console.log('DOM fully loaded. Initializing page...');
    try {
        taskDetailsCache = {};
        progressReportsCache = {};
        await Promise.all([
            fetchUsers(),
            fetchTasks()
        ]);

        await renderTaskTable(tasks);

        document.getElementById('filterButton').addEventListener('click', async () => {
            taskDetailsCache = {};
            progressReportsCache = {};
            const filters = getFilters();
            const filteredTasks = await fetchTasks(filters);
            await renderTaskTable(filteredTasks);
        });

        document.getElementById('searchButton').addEventListener('click', async () => {
            taskDetailsCache = {};
            progressReportsCache = {};
            const filters = getFilters();
            const filteredTasks = await fetchTasks(filters);
            await renderTaskTable(filteredTasks);
        });

        document.getElementById('createTaskButton').addEventListener('click', () => toggleModal('createTaskModal'));
        document.getElementById('createTaskForm').addEventListener('submit', createTask);
        document.getElementById('editTaskForm').addEventListener('submit', updateTask);

        // Toggle sidebar
        const hamburger = document.getElementById('hamburger');
        const sidebar = document.getElementById('sidebar');
        const overlay = document.getElementById('overlay');
        const main = document.querySelector('main');
        if (hamburger && sidebar && overlay && main) {
            hamburger.addEventListener('click', () => {
                hamburger.classList.toggle('active');
                sidebar.classList.toggle('show');
                overlay.classList.toggle('active');
                main.classList.toggle('active');
            });
            overlay.addEventListener('click', () => {
                hamburger.classList.remove('active');
                sidebar.classList.remove('show');
                overlay.classList.remove('active');
                main.classList.remove('active');
                document.querySelectorAll('.dropdown-menu').forEach(menu => menu.classList.remove('active'));
                document.querySelectorAll('.dropdown-toggle').forEach(toggle => toggle.classList.remove('active'));
            });
        }

        const dropdownToggles = document.querySelectorAll('.dropdown-toggle');
        dropdownToggles.forEach(toggle => {
            toggle.addEventListener('click', (e) => {
                e.preventDefault();
                const dropdownMenu = toggle.nextElementSibling;
                const isActive = dropdownMenu.classList.contains('active');
                document.querySelectorAll('.dropdown-menu').forEach(menu => menu.classList.remove('active'));
                document.querySelectorAll('.dropdown-toggle').forEach(t => t.classList.remove('active'));
                if (!isActive) {
                    dropdownMenu.classList.add('active');
                    toggle.classList.add('active');
                }
            });
        });

        document.addEventListener('click', (e) => {
            if (!e.target.closest('.dropdown')) {
                document.querySelectorAll('.dropdown-menu').forEach(menu => menu.classList.remove('active'));
                document.querySelectorAll('.dropdown-toggle').forEach(toggle => toggle.classList.remove('active'));
            }
        });
    } catch (error) {
        alert('Lỗi khi tải dữ liệu ban đầu: ' + error.message);
    }
});

// Modal toggle function
function toggleModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.toggle('active');
}