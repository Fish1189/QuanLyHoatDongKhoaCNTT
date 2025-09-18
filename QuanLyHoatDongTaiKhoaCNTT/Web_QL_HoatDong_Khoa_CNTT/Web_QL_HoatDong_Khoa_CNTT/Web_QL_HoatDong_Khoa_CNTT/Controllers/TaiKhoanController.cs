using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using System.Globalization;
using Web_QL_HoatDong_Khoa_CNTT.DTOs;
using Web_QL_HoatDong_Khoa_CNTT.Models;
using Web_QL_HoatDong_Khoa_CNTT.Services;

namespace Web_QL_HoatDong_Khoa_CNTT.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class TaiKhoanController : ControllerBase
    {
        private readonly NguoiDungService _nguoiDungService;
        private readonly EmailService _emailService;


        public TaiKhoanController(NguoiDungService nguoiDungService, EmailService emailService)
        {
            _nguoiDungService = nguoiDungService ?? throw new ArgumentNullException(nameof(nguoiDungService));
            _emailService = emailService ?? throw new ArgumentNullException(nameof(emailService));
        }

        /// <summary>
        /// Creates a new user.
        /// </summary>
        /// <param name="nguoiDungDTO">The user data to create.</param>
        /// <returns>The created user's details.</returns>
        /// <response code="201">User created successfully.</response>
        /// <response code="400">Invalid user data or date format.</response>
        [HttpPost("taonguoidung")]
        [ProducesResponseType(StatusCodes.Status201Created)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public async Task<IActionResult> CreateNguoiDung([FromBody] NguoiDungDTO nguoiDungDTO)
        {
            if (nguoiDungDTO == null)
            {
                return BadRequest("Dữ liệu không hợp lệ");
            }

            try
            {
                // Parse date from dd-MM-yyyy to yyyy-MM-dd
                DateOnly parsedDate = DateOnly.ParseExact(nguoiDungDTO.NgaySinh, "dd-MM-yyyy", CultureInfo.InvariantCulture);
                nguoiDungDTO.NgaySinh = parsedDate.ToString("yyyy-MM-dd");

                // Create user via service
                var newMaNguoiDung = await _nguoiDungService.CreateNguoiDungAsync(nguoiDungDTO);

                return CreatedAtAction(nameof(CreateNguoiDung), new { id = newMaNguoiDung }, new
                {
                    MaNguoiDung = newMaNguoiDung,
                    HoTen = nguoiDungDTO.HoTen,
                    Email = nguoiDungDTO.Email
                });
            }
            catch (FormatException ex)
            {
                ModelState.AddModelError("NgaySinh", $"Ngày sinh không hợp lệ. Vui lòng nhập theo định dạng dd-MM-yyyy. Lỗi: {ex.Message}");
                return ValidationProblem(ModelState);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Lỗi server: {ex.Message}");
            }
        }

        /// <summary>
        /// Retrieves user information by user ID.
        /// </summary>
        /// <param name="maNguoiDung">The user ID.</param>
        /// <returns>The user's details.</returns>
        /// <response code="200">User details retrieved successfully.</response>
        /// <response code="404">User not found.</response>
        [HttpGet("lay-thong-tin/{maNguoiDung}")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<IActionResult> GetThongTinNguoiDung(string maNguoiDung)
        {
            var nguoiDung = await _nguoiDungService.GetNguoiDungByMaNguoiDungAsync(maNguoiDung);

            if (nguoiDung == null)
            {
                return NotFound(new { Message = "Không tìm thấy người dùng." });
            }

            return Ok(nguoiDung);
        }

        /// <summary>
        /// Sends an OTP code to the user's email for password reset.
        /// </summary>
        /// <param name="request">The email request containing the user's email.</param>
        /// <returns>Confirmation of OTP sent.</returns>
        /// <response code="200">OTP sent successfully.</response>
        /// <response code="400">Invalid email.</response>
        /// <response code="404">User not found.</response>
        [HttpPost("gui-ma-otp")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<IActionResult> SendOtp([FromBody] SendOtpRequest request)
        {
            if (string.IsNullOrEmpty(request.Email))
            {
                return BadRequest("Email không hợp lệ.");
            }

            // Check if user exists
            var nguoiDung = await _nguoiDungService.GetNguoiDungByEmailAsync(request.Email);
            if (nguoiDung == null)
            {
                return NotFound("Người dùng không tồn tại.");
            }

            // Generate random OTP
            var otpCode = new Random().Next(100000, 999999).ToString();

            // Save OTP to cache
            _nguoiDungService.SaveOtpToCache(request.Email, otpCode);

            // Send OTP via email
            var subject = "Mã xác nhận OTP";
            var body = $"Mã OTP của bạn là: {otpCode}";
            await _emailService.SendEmailAsync(request.Email, subject, body);

            return Ok("Mã OTP đã được gửi qua email.");
        }

        /// <summary>
        /// Changes the user's password using an OTP.
        /// </summary>
        /// <param name="dto">The change password request containing email, OTP, and new password.</param>
        /// <returns>Confirmation of password change.</returns>
        /// <response code="200">Password changed successfully.</response>
        /// <response code="400">Invalid email, OTP, or data.</response>
        [HttpPost("thay-doi-mat-khau")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public async Task<IActionResult> ChangePassword([FromBody] ChangePassword dto)
        {
            if (dto == null || string.IsNullOrEmpty(dto.Email) || string.IsNullOrEmpty(dto.Otp) || string.IsNullOrEmpty(dto.NewPassword))
            {
                return BadRequest("Dữ liệu không hợp lệ.");
            }

            var nguoiDung = await _nguoiDungService.GetNguoiDungByEmailAsync(dto.Email);
            if (nguoiDung == null)
            {
                return BadRequest("Email không tồn tại.");
            }

            var otpValid = await _nguoiDungService.ValidateOtpAsync(dto.Email, dto.Otp);
            if (!otpValid)
            {
                return BadRequest("Mã OTP không hợp lệ hoặc đã hết hạn.");
            }

            // Create DTO for updating password
            var updateDto = new NguoiDungUpdateDTO
            {
                HoTen = nguoiDung.HoTen,
                SoDienThoai = nguoiDung.SoDienThoai,
                Email = nguoiDung.Email,
                NgaySinh = nguoiDung.NgaySinh.ToString("yyyy-MM-dd"),
                CCCD = nguoiDung.CCCD,
                MaDonVi = nguoiDung.MaDonVi,
                MaBoMon = nguoiDung.MaBoMon,
                MaVaiTro = nguoiDung.MaVaiTro,
                TrangThaiTaiKhoan = nguoiDung.TrangThaiTaiKhoan ? "Đang hoạt động" : "Bị khóa",
                GioiTinh = nguoiDung.GioiTinh
            };

            // Update password
            nguoiDung.MatKhau = _nguoiDungService.HashPassword(dto.NewPassword);
            var result = await _nguoiDungService.UpdateNguoiDungAsync(nguoiDung.MaNguoiDung, updateDto);

            if (!result)
            {
                return StatusCode(500, "Lỗi khi cập nhật mật khẩu.");
            }

            return Ok(new { Message = "Mật khẩu đã được thay đổi thành công." });
        }

        /// <summary>
        /// Updates user information.
        /// </summary>
        /// <param name="maNguoiDung">The user ID.</param>
        /// <param name="updatedDto">The updated user data.</param>
        /// <returns>Confirmation of update.</returns>
        /// <response code="200">User updated successfully.</response>
        /// <response code="400">Invalid data or date format.</response>
        /// <response code="404">User not found.</response>
        [HttpPut("{maNguoiDung}")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<IActionResult> UpdateNguoiDung(string maNguoiDung, [FromBody] NguoiDungUpdateDTO updatedDto)
        {
            if (updatedDto == null)
            {
                return BadRequest("Dữ liệu không hợp lệ.");
            }

            try
            {
                // Parse date from dd-MM-yyyy to yyyy-MM-dd
                DateOnly parsedDate = DateOnly.ParseExact(updatedDto.NgaySinh, "dd-MM-yyyy", CultureInfo.InvariantCulture);
                updatedDto.NgaySinh = parsedDate.ToString("yyyy-MM-dd");

                var result = await _nguoiDungService.UpdateNguoiDungAsync(maNguoiDung, updatedDto);

                if (result)
                {
                    return Ok(new { Message = "Cập nhật thông tin người dùng thành công." });
                }
                else
                {
                    return NotFound(new { Message = "Người dùng không tồn tại." });
                }
            }
            catch (FormatException ex)
            {
                ModelState.AddModelError("NgaySinh", $"Ngày sinh không hợp lệ. Vui lòng nhập theo định dạng dd-MM-yyyy. Lỗi: {ex.Message}");
                return ValidationProblem(ModelState);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Lỗi server: {ex.Message}");
            }
        }

        [HttpPut("/cap-nhat-thong-tin/{maNguoiDung}")]
        public async Task<IActionResult> UpdateNguoiDung01(string maNguoiDung, [FromBody] NguoiDungUpdate_DTO updatedDto)
        {

            DateOnly parsedDate = DateOnly.ParseExact(updatedDto.NgaySinh, "dd-MM-yyyy", CultureInfo.InvariantCulture);

            // Cập nhật ngày sinh trong DTO (sử dụng DateTime)
            updatedDto.NgaySinh = parsedDate.ToString("yyyy-MM-dd");
            var result = await _nguoiDungService.UpdateNguoiDungAsync01(maNguoiDung, updatedDto);

            if (result)
            {
                return Ok(new { message = "Cập nhật thông tin người dùng thành công." });
            }
            else
            {
                return NotFound(new { message = "Người dùng không tồn tại." });
            }
        }

        [HttpGet("by-email")]
        public async Task<IActionResult> GetNguoiDungByEmail([FromQuery] string email)
        {
            if (string.IsNullOrEmpty(email))
                return BadRequest("Email không được để trống.");

            var result = await _nguoiDungService.GetNguoiDungByEmail(email);

            if (result == null)
                return NotFound("Không tìm thấy người dùng với email này.");

            return Ok(result);
        }

        [HttpGet("suggest-email")]
        public IActionResult SuggestEmail([FromQuery] string query)
        {
            var result = _nguoiDungService.GoiYEmail(query);
            return Ok(result);
        }

        [HttpGet("danh-sach")]
        public async Task<IActionResult> GetAllNguoiDung()
        {
            try
            {
                var nguoidungList = await _nguoiDungService.GetAllNguoiDungAsync();
                return Ok(nguoidungList);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpGet("lay-ma-nguoi-dung")]
        public IActionResult LayMaNguoiDungTheoHoTen([FromQuery] string hoTen)
        {
            if (string.IsNullOrWhiteSpace(hoTen))
            {
                return BadRequest("Họ tên không được để trống.");
            }

            var maNguoiDung = _nguoiDungService.GetMaNguoiDungByHoTen(hoTen);

            if (maNguoiDung == null)
            {
                return NotFound("Không tìm thấy người dùng.");
            }

            return Ok(new { MaNguoiDung = maNguoiDung });
        }

    }
}