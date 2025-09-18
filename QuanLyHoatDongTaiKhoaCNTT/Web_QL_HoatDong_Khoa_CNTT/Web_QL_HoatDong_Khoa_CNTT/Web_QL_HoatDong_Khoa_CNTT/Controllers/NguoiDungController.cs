using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Web_QL_HoatDong_Khoa_CNTT.DTOs;
using Web_QL_HoatDong_Khoa_CNTT.Models;
using Web_QL_HoatDong_Khoa_CNTT.Services;

namespace Web_QL_HoatDong_Khoa_CNTT.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class NguoiDungController : ControllerBase
    {
        private readonly INguoiDungService _nguoiDungService;

        public NguoiDungController(INguoiDungService nguoiDungService)
        {
            _nguoiDungService = nguoiDungService ?? throw new ArgumentNullException(nameof(nguoiDungService));
        }

        /// <summary>
        /// Retrieves a list of users by department name.
        /// </summary>
        /// <param name="tenBoMon">The name of the department (TenBoMon).</param>
        /// <returns>A list of users belonging to the specified department.</returns>
        /// <response code="200">Returns the list of users.</response>
        /// <response code="400">If the department name is invalid or not found.</response>
        /// <response code="401">If the user is not authenticated.</response>
        /// <response code="500">If an internal server error occurs.</response>
        [HttpGet("by-ten-bo-mon/{tenBoMon}")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        [ProducesResponseType(StatusCodes.Status500InternalServerError)]
        [AllowAnonymous]
        public async Task<ActionResult<IEnumerable<NguoiDungDto>>> GetNguoiDungByTenBoMon(string tenBoMon)
        {
            if (string.IsNullOrWhiteSpace(tenBoMon))
            {
                return BadRequest("Department name cannot be empty.");
            }

            try
            {
                var users = await _nguoiDungService.GetNguoiDungByTenBoMonAsync(tenBoMon);
                if (users == null || !users.Any())
                {
                    return NotFound($"No users found for department: {tenBoMon}");
                }
                return Ok(users);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        /// <summary>
        /// Retrieves a list of all users.
        /// </summary>
        /// <returns>A list of users.</returns>
        /// <response code="200">Returns the list of users.</response>
        /// <response code="401">If the user is not authenticated.</response>
        [HttpGet("danhsach")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        public async Task<IActionResult> GetDanhSachNguoiDung()
        {
            var danhSach = await _nguoiDungService.GetDanhSachNguoiDungAsync();
            return Ok(danhSach);
        }

        /// <summary>
        /// Retrieves a list of users with their IDs.
        /// </summary>
        /// <returns>A list of users with their IDs.</returns>
        /// <response code="200">Returns the list of users.</response>
        /// <response code="401">If the user is not authenticated.</response>
        [HttpGet("danhsachvoima")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        public async Task<IActionResult> GetDanhSachNguoiDungVoiMa()
        {
            var danhSach = await _nguoiDungService.GetDanhSachNguoiDungVoiMaAsync();
            return Ok(danhSach);
        }

        /// <summary>
        /// Updates user information.
        /// </summary>
        /// <param name="nguoiDung">The user data to update.</param>
        /// <returns>The updated user data.</returns>
        /// <response code="200">Returns the updated user data.</response>
        /// <response code="400">If the user data is invalid.</response>
        /// <response code="401">If the user is not authenticated.</response>
        /// <response code="404">If the user does not exist.</response>
        [HttpPut("capnhat")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<IActionResult> CapNhatNguoiDung([FromBody] UpdateUserDto nguoiDung)
        {
            if (nguoiDung == null || string.IsNullOrEmpty(nguoiDung.MaNguoiDung))
                return BadRequest("Dữ liệu người dùng không hợp lệ");

            var updatedUser = await _nguoiDungService.CapNhatNguoiDungAsync(nguoiDung);
            if (updatedUser == null)
                return NotFound("Người dùng không tồn tại");

            return Ok(updatedUser);
        }

        /// <summary>
        /// Toggles the status of a user.
        /// </summary>
        /// <param name="maNguoiDung">The ID of the user.</param>
        /// <returns>Confirmation of status change.</returns>
        /// <response code="200">Status changed successfully.</response>
        /// <response code="401">If the user is not authenticated.</response>
        /// <response code="404">If the user does not exist.</response>
        [HttpPut("doiTrangThai/{maNguoiDung}")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<IActionResult> DoiTrangThai(string maNguoiDung)
        {
            bool result = await _nguoiDungService.DoiTrangThaiAsync(maNguoiDung);
            if (!result) return NotFound("Người dùng không tồn tại");

            return Ok("Đã đổi trạng thái thành công");
        }

        /// <summary>
        /// Resets the password of a user.
        /// </summary>
        /// <param name="maNguoiDung">The ID of the user.</param>
        /// <returns>Confirmation of password reset.</returns>
        /// <response code="200">Password reset successfully.</response>
        /// <response code="401">If the user is not authenticated.</response>
        /// <response code="404">If the user does not exist.</response>
        [HttpPut("resetMatKhau/{maNguoiDung}")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]

        public async Task<IActionResult> ResetMatKhau(string maNguoiDung)
        {
            bool result = await _nguoiDungService.ResetMatKhauAsync(maNguoiDung);
            if (!result) return NotFound("Người dùng không tồn tại");
            return Ok("Đặt lại mật khẩu thành công");
        }

        [HttpGet("theo-bo-mon/{maBoMon}")]
        [AllowAnonymous]
        public async Task<ActionResult<List<NguoiDungDto>>> GetNguoiDungByBoMon(string maBoMon)
        {
            try
            {
                var nguoiDungList = await _nguoiDungService.GetNguoiDungByBoMonAsync(maBoMon);
                return Ok(nguoiDungList);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(ex.Message);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Lỗi server: {ex.Message}");
            }
        }
        [HttpGet("page/{pageNumber}")]
        public async Task<IActionResult> GetNguoiDungTheoTrang(int pageNumber)
        {
            var result = await _nguoiDungService.GetNguoiDungTheoTrangAsync(pageNumber, 50);
            return Ok(result);
        }
        [HttpGet("export-csv-save")]
        public async Task<IActionResult> ExportCsvSave()
        {
            var users = await _nguoiDungService.GetDanhSachNguoiDungAsync();
            var count = users.Count; // Đếm thử số user

            if (count == 0)
            {
                return BadRequest(new { message = "Không có dữ liệu người dùng để xuất" });
            }

            var exportDir = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "exports");
            Directory.CreateDirectory(exportDir);
            var filePath = Path.Combine(exportDir, "nguoidung.csv");

            // Ghi file UTF-8 có BOM để Excel đọc đúng tiếng Việt
            await using var writer = new StreamWriter(filePath, false, new UTF8Encoding(true));

            // Header
            await writer.WriteLineAsync("MaNguoiDung,HoTen,SoDienThoai,Email,CCCD,NgaySinh,GioiTinh,DonVi,BoMon,VaiTro,TrangThai");

            // Data
            foreach (var u in users)
            {
                string line =
                    $"{u.MaNguoiDung}," +
                    $"\"{u.HoTen}\"," +
                    $"\"{u.SoDienThoai}\"," +
                    $"\"{u.Email}\"," +
                    $"\"{u.CCCD}\"," +
                    $"\"{u.NgaySinh}\"," +
                    $"\"{u.GioiTinh}\"," +
                    $"\"{u.TenDonVi}\"," +
                    $"\"{u.TenBoMon}\"," +
                    $"\"{u.TenVaiTro}\"," +
                    $"\"{u.TrangThaiTaiKhoan}\"";

                await writer.WriteLineAsync(line);
            }

            var downloadUrl = $"{Request.Scheme}://{Request.Host}/exports/nguoidung.csv";

            return Ok(new { message = $"Xuất file thành công ({count} dòng)", filePath, downloadUrl });
        }


    }
}