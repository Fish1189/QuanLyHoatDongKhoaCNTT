document.getElementById('loginForm').addEventListener('submit', async function (e) {
    e.preventDefault();

    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value.trim();
    const errorMessage = document.getElementById('error-message');

    if (!username || !password) {
        errorMessage.textContent = 'Vui lòng nhập đầy đủ tên tài khoản và mật khẩu.';
        return;
    }

    try {
        const response = await fetch('https://localhost:7085/api/DangNhap/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password })
        });

        const result = await response.json();

        if (response.ok) {
            const token = result.token;
            localStorage.setItem('token', token);

            // ✅ Giải mã token đúng cách (base64-url safe)
            const parseJwt = (token) => {
                try {
                    const base64Url = token.split('.')[1];
                    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
                    const jsonPayload = decodeURIComponent(atob(base64).split('').map(c =>
                        '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)
                    ).join(''));
                    return JSON.parse(jsonPayload);
                } catch (e) {
                    console.error("Lỗi giải mã token:", e);
                    return null;
                }
            };

            const decodedPayload = parseJwt(token);

            if (!decodedPayload) {
                errorMessage.textContent = 'Không thể giải mã token.';
                return;
            }

            const role = decodedPayload["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"];

            errorMessage.textContent = '';
            alert('Đăng nhập thành công');

            // Chuyển hướng theo role
            switch (role) {
                case 'VT001':
                    window.location.href = "/home_truongkhoa.html";
                    break;
                case 'VT003':
                    window.location.href = "/home_tbm.html";
                    break;
                case 'VT004':
                    window.location.href = "/home_gv.html";
                    break;
                case 'VT002':
                    window.location.href = "/home_giaovu.html";
                    break;
                default:
                    alert('Không xác định vai trò người dùng.');
                    break;
            }
        } else {
            errorMessage.textContent = result.message || 'Tên tài khoản hoặc mật khẩu không đúng.';
        }
    } catch (err) {
        console.error(err);
        errorMessage.textContent = 'Đã xảy ra lỗi kết nối đến máy chủ.';
    }
});
