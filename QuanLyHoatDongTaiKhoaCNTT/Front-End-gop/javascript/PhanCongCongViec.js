        // Khởi tạo biến toàn cục
let tasks = [];
let assignments = [];
let users = [];
let selectedAssignees = [];
let taskDetailsCache = {};

// Hàm gọi API với xử lý lỗi
async function callApi(method, url, data = null) {
    try {
        const options = {
            method: method,
            headers: {
                'Content-Type': 'application/json',
                'Accept': '*/*'
            }
        };
        if (data) {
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
async function fetchTasks() {
    try {
        const url = 'https://localhost:7085/api/CongViec/danh-sach';
        const response = await callApi('GET', url);
        tasks = Array.isArray(response) ? response : response.$values || [];
        console.log('Fetched tasks:', tasks); // Debug log
        renderTaskList();
    } catch (error) {
        console.error('Error fetching tasks:', error);
        alert('Lỗi khi lấy danh sách công việc: ' + error.message);
    }
}

// Hàm lấy chi tiết công việc
async function fetchTaskDetails(taskId) {
    try {
        if (taskDetailsCache[taskId]) {
            return taskDetailsCache[taskId];
        }
        const url = `https://localhost:7085/api/CongViec/chi-tiet/${taskId}`;
        const task = await callApi('GET', url);
        taskDetailsCache[taskId] = task;
        console.log(`Fetched task details for ${taskId}:`, task); // Debug log
        return task;
    } catch (error) {
        console.error(`Error fetching task details for ${taskId}:`, error);
        throw error;
    }
}

// Hàm lấy danh sách người dùng
async function fetchUsers() {
    try {
        const url = 'https://localhost:7085/api/TaiKhoan/danh-sach';
        const response = await callApi('GET', url);
        users = Array.isArray(response) ? response : response.$values || [];
        console.log('Fetched users:', users); // Debug log
    } catch (error) {
        console.error('Error fetching users:', error);
        alert('Lỗi khi lấy danh sách người dùng: ' + error.message);
    }
}

// Hàm hiển thị danh sách công việc
function renderTaskList() {
    const taskList = document.getElementById('task-list');
    if (!taskList) {
        console.error('Element with ID "task-list" not found.');
        return;
    }
    const filterAssignment = document.getElementById('filterAssignment')?.value || '';
    taskList.innerHTML = '';

    const filteredTasks = tasks.filter(task => {
        const isAssigned = task.nguoiThucHienND && Array.isArray(task.nguoiThucHienND) && task.nguoiThucHienND.length > 0;
        if (filterAssignment === 'assigned') return isAssigned;
        if (filterAssignment === 'unassigned') return !isAssigned;
        return true;
    });

    if (filteredTasks.length === 0) {
        taskList.innerHTML = '<p class="text-gray-500 italic">Không có công việc nào.</p>';
        return;
    }

    filteredTasks.forEach(task => {
        const taskItem = document.createElement('div');
        taskItem.className = 'task-item p-3 border rounded-md cursor-pointer';
        taskItem.dataset.taskId = task.maCongViec;
        taskItem.innerHTML = `
            <h3 class="text-lg font-medium text-gray-800">${task.tieuDe}</h3>
            <p class="text-sm text-gray-600">${task.moTa}</p>
            <p class="text-xs text-gray-500">Người giao: ${task.nguoiGiaoND?.hoTen || task.nguoiGiao}</p>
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
            <p class="text-sm text-gray-600">Người giao: ${task.nguoiGiaoND?.hoTen || task.nguoiGiao}</p>
            <p class="text-sm text-gray-600">Ngày giao: ${task.ngayGiao}</p>
        `;
        document.querySelectorAll('.task-item').forEach(item => {
            item.classList.remove('task-selected');
            if (item.dataset.taskId === taskId) {
                item.classList.add('task-selected');
            }
        });
        renderAssignmentHistory(task);
        const assignmentForm = document.getElementById('assignment-form');
        if (assignmentForm) {
            assignmentForm.dataset.taskId = taskId;
        } else {
            console.error('Element with ID "assignment-form" not found.');
        }
        selectedAssignees = [];
        renderSelectedAssignees();
    } catch (error) {
        alert('Lỗi khi lấy chi tiết công việc: ' + error.message);
    }
}

// Hàm hiển thị danh sách người thực hiện đã chọn
function renderSelectedAssignees() {
    const selectedAssigneesDiv = document.getElementById('selected-assignees');
    const assigneeIdsInput = document.getElementById('assignee-ids');
    if (!selectedAssigneesDiv || !assigneeIdsInput) {
        console.error('Elements for selected assignees not found.');
        return;
    }
    selectedAssigneesDiv.innerHTML = '';
    if (selectedAssignees.length === 0) {
        selectedAssigneesDiv.innerHTML = '<p class="text-gray-500 italic">Chưa chọn người thực hiện.</p>';
        assigneeIdsInput.value = '';
        return;
    }
    selectedAssignees.forEach(user => {
        const tag = document.createElement('span');
        tag.className = 'user-tag';
        tag.innerHTML = `
            ${user.hoTen} (${user.maNguoiDung})
            <span class="remove-user" data-id="${user.maNguoiDung}">×</span>
        `;
        tag.querySelector('.remove-user').addEventListener('click', () => {
            selectedAssignees = selectedAssignees.filter(u => u.maNguoiDung !== user.maNguoiDung);
            renderSelectedAssignees();
        });
        selectedAssigneesDiv.appendChild(tag);
    });
    assigneeIdsInput.value = selectedAssignees.map(u => u.maNguoiDung).join(',');
}

// Hàm hiển thị danh sách người dùng trong modal
function populateUserList() {
    const userList = document.getElementById('user-list');
    if (!userList) {
        console.error('Element with ID "user-list" not found.');
        return;
    }
    userList.innerHTML = '';
    users.forEach(user => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><input type="checkbox" class="user-checkbox" data-id="${user.maNguoiDung}" ${selectedAssignees.some(u => u.maNguoiDung === user.maNguoiDung) ? 'checked' : ''}></td>
            <td>${user.maNguoiDung}</td>
            <td>${user.hoTen}</td>
        `;
        userList.appendChild(row);
    });
    document.querySelectorAll('.user-checkbox').forEach(checkbox => {
        checkbox.addEventListener('change', (e) => {
            const userId = e.target.dataset.id;
            const user = users.find(u => u.maNguoiDung === userId);
            if (e.target.checked) {
                if (!selectedAssignees.some(u => u.maNguoiDung === userId)) {
                    selectedAssignees.push(user);
                }
            } else {
                selectedAssignees = selectedAssignees.filter(u => u.maNguoiDung !== userId);
            }
            updateSelectAllCheckbox();
        });
    });
    const selectAllCheckbox = document.getElementById('select-all-users');
    if (selectAllCheckbox) {
        selectAllCheckbox.checked = users.length > 0 && selectedAssignees.length === users.length;
        selectAllCheckbox.addEventListener('change', (e) => {
            const checkboxes = document.querySelectorAll('.user-checkbox');
            if (e.target.checked) {
                selectedAssignees = [...users];
                checkboxes.forEach(cb => cb.checked = true);
            } else {
                selectedAssignees = [];
                checkboxes.forEach(cb => cb.checked = false);
            }
        });
    }
}

// Hàm cập nhật trạng thái checkbox chọn tất cả
function updateSelectAllCheckbox() {
    const selectAllCheckbox = document.getElementById('select-all-users');
    if (!selectAllCheckbox) return;
    const checkboxes = document.querySelectorAll('.user-checkbox');
    selectAllCheckbox.checked = checkboxes.length > 0 && Array.from(checkboxes).every(cb => cb.checked);
}

// Hàm hiển thị lịch sử phân công
function renderAssignmentHistory(task) {
    const assignmentList = document.getElementById('assignment-list');
    if (!assignmentList) {
        console.error('Element with ID "assignment-list" not found.');
        return;
    }
    assignmentList.innerHTML = '';
    const taskAssignments = Array.isArray(task.nguoiThucHienND) ? task.nguoiThucHienND : [];
    if (taskAssignments.length === 0) {
        assignmentList.innerHTML = '<p class="text-gray-500 italic">Chưa có phân công nào.</p>';
        return;
    }
    taskAssignments.forEach(assignment => {
        const assignmentItem = document.createElement('div');
        assignmentItem.className = 'p-3 border rounded-md';
        assignmentItem.innerHTML = `
            <p class="text-sm text-gray-600">Người thực hiện: ${assignment.hoTen || 'Không xác định'} (${assignment.maNguoiDung || 'N/A'})</p>
            <p class="text-sm text-gray-600">Ngày hết hạn: ${assignment.ngayHetHan || 'Chưa xác định'}</p>
        `;
        assignmentList.appendChild(assignmentItem);
    });
}

// Hàm xử lý gửi phân công
async function handleAssignmentSubmit(event) {
    event.preventDefault();
    const taskId = event.target.dataset.taskId;
    if (!taskId) {
        alert('Vui lòng chọn một công việc trước.');
        return;
    }
    const dueDate = document.getElementById('due-date').value;
    if (selectedAssignees.length === 0) {
        alert('Vui lòng chọn ít nhất một người thực hiện.');
        return;
    }
    try {
        const data = {
            maCongViec: taskId,
            danhSachMaNguoiDung: selectedAssignees.map(u => u.maNguoiDung),
            ngayHetHan: dueDate || null
        };
        const result = await callApi('POST', 'https://localhost:7085/api/CongViec/phan-cong', data);
        alert(result.message);
        event.target.reset();
        selectedAssignees = [];
        renderSelectedAssignees();
        const task = await fetchTaskDetails(taskId);
        renderAssignmentHistory(task);
        await fetchTasks();
    } catch (error) {
        alert('Lỗi khi phân công: ' + error.message);
    }
}

// Hàm xử lý thêm công việc mới
async function handleNewTaskSubmit(event) {
    event.preventDefault();
    const title = document.getElementById('newTaskTitle').value.trim();
    const description = document.getElementById('newTaskDescription').value.trim();
    const startDate = document.getElementById('newTaskStartDate').value;
    const assignerId = document.getElementById('newTaskAssigner').value.trim();
    const departmentId = 'BM002'; // Thay bằng input thực tế nếu có
    if (!title || !description || !startDate || !assignerId) {
        alert('Vui lòng nhập đầy đủ thông tin.');
        return;
    }
    try {
        const data = {
            tieuDe: title,
            moTa: description,
            ngayGiao: startDate,
            maBoMon: departmentId
        };
        const result = await callApi('POST', `https://localhost:7085/api/CongViec/tao-moi?maNguoiGiao=${assignerId}`, data);
        alert(result.message);
        document.getElementById('newTaskTitle').value = '';
        document.getElementById('newTaskDescription').value = '';
        document.getElementById('newTaskStartDate').value = '';
        document.getElementById('newTaskAssigner').value = '';
        toggleModal('addTaskModal');
        document.getElementById('taskAddMessage').style.display = 'block';
        setTimeout(() => {
            document.getElementById('taskAddMessage').style.display = 'none';
        }, 2000);
        await fetchTasks();
    } catch (error) {
        alert('Lỗi khi thêm công việc: ' + error.message);
    }
}

// Khởi tạo trang
document.addEventListener('DOMContentLoaded', async () => {
    console.log('DOM fully loaded. Initializing page...');
    try {
        await Promise.all([
            fetchTasks(),
            fetchUsers()
        ]);

        const assignmentForm = document.getElementById('assignment-form');
        if (assignmentForm) {
            assignmentForm.addEventListener('submit', handleAssignmentSubmit);
        }
        const filterAssignment = document.getElementById('filterAssignment');
        if (filterAssignment) {
            filterAssignment.addEventListener('change', () => renderTaskList());
        }
        const addTaskButton = document.getElementById('addTaskButton');
        if (addTaskButton) {
            addTaskButton.addEventListener('click', () => toggleModal('addTaskModal'));
        }
        const submitNewTaskButton = document.getElementById('submitNewTaskButton');
        if (submitNewTaskButton) {
            submitNewTaskButton.addEventListener('click', handleNewTaskSubmit);
        }
        const selectAssigneesButton = document.getElementById('selectAssigneesButton');
        if (selectAssigneesButton) {
            selectAssigneesButton.addEventListener('click', () => {
                populateUserList();
                toggleModal('assigneeModal');
            });
        }
        const confirmAssignees = document.getElementById('confirmAssignees');
        if (confirmAssignees) {
            confirmAssignees.addEventListener('click', () => {
                toggleModal('assigneeModal');
                renderSelectedAssignees();
            });
        }
        const cancelAssignees = document.getElementById('cancelAssignees');
        if (cancelAssignees) {
            cancelAssignees.addEventListener('click', () => {
                toggleModal('assigneeModal');
            });
        }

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

        // Toggle dropdown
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

        // Toggle avatar dropdown
        const avatar = document.getElementById('avatar');
        const avatarDropdown = document.getElementById('avatarDropdown');
        if (avatar && avatarDropdown) {
            avatar.addEventListener('click', () => avatarDropdown.classList.toggle('active'));
            document.addEventListener('click', (e) => {
                if (!e.target.closest('.avatar-container')) avatarDropdown.classList.remove('active');
            });
        }

        // Modal interactions
        const modalLinks = [
            { linkId: 'thongTinTaiKhoanLink', modalId: 'userInfo' },
            { linkId: 'logout', modalId: 'logoutModal' },
            { linkId: 'change-password', modalId: 'otpModal', isDataAction: true }
        ];
        modalLinks.forEach(({ linkId, modalId, isDataAction }) => {
            const link = isDataAction ? document.querySelector(`[data-action="${linkId}"]`) : document.getElementById(linkId);
            if (link) {
                link.addEventListener('click', (e) => {
                    e.preventDefault();
                    toggleModal(modalId);
                });
            }
        });
    } catch (error) {
        console.error('Initialization error:', error);
        alert('Lỗi khi tải dữ liệu ban đầu: ' + error.message);
    }
});

// Modal toggle function
function toggleModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.toggle('active');
    } else {
        console.error(`Modal with ID "${modalId}" not found.`);
    }
}
   