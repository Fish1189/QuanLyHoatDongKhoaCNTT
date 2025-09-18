using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Web_QL_HoatDong_Khoa_CNTT.DTOs;
using Web_QL_HoatDong_Khoa_CNTT.Models;
using Web_QL_HoatDong_Khoa_CNTT.Services;

namespace Web_QL_HoatDong_Khoa_CNTT.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class CongViecController : ControllerBase
    {
        private readonly ICongViecService _congViecService;
        private readonly IWebHostEnvironment _environment;

        public CongViecController(ICongViecService congViecService, IWebHostEnvironment environment)
        {
            _congViecService = congViecService;
            _environment = environment;
        }

        [HttpGet("danh-sach")]
        public async Task<IActionResult> GetTasks([FromQuery] string filter = "")
        {
            try
            {
                var tasks = await _congViecService.GetAllTasksAsync(filter);
                return Ok(tasks);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = $"Lỗi khi lấy danh sách công việc: {ex.Message}" });
            }
        }

        [HttpGet("chi-tiet/{taskId}")]
        public async Task<IActionResult> GetTaskDetails(string taskId)
        {
            try
            {
                var task = await _congViecService.GetTaskByIdAsync(taskId);
                return Ok(task);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = $"Lỗi khi lấy chi tiết công việc: {ex.Message}" });
            }
        }

        [HttpGet("chi-tiet-day-du/{taskId}")]
        public async Task<IActionResult> GetDetailedTaskDetails(string taskId)
        {
            try
            {
                var task = await _congViecService.GetDetailedTaskByIdAsync(taskId);
                return Ok(task);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = $"Lỗi khi lấy chi tiết đầy đủ công việc: {ex.Message}" });
            }
        }

        [HttpPost("phan-cong")]
        public async Task<IActionResult> AssignTask([FromBody] PhanCongRequest request)
        {
            try
            {
                var message = await _congViecService.AssignTaskAsync(request);
                return Ok(new { message });
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = $"Lỗi khi phân công: {ex.Message}" });
            }
        }

        [HttpPost("tao-moi")]
        public async Task<IActionResult> CreateTask([FromQuery] string maNguoiGiao, [FromBody] CreateCongViecRequest request)
        {
            try
            {
                var message = await _congViecService.CreateTaskAsync(maNguoiGiao, request);
                return Ok(new { message });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = $"Lỗi khi tạo công việc: {ex.Message}" });
            }
        }

        [HttpPut("{maCongViec}")]
        public async Task<IActionResult> UpdateTask(string maCongViec, [FromBody] UpdateCongViecRequest request)
        {
            try
            {
                var message = await _congViecService.UpdateTaskAsync(maCongViec, request);
                return Ok(new { message });
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = $"Lỗi khi cập nhật công việc: {ex.Message}" });
            }
        }

        [HttpDelete("{maCongViec}")]
        public async Task<IActionResult> DeleteTask(string maCongViec)
        {
            try
            {
                var message = await _congViecService.DeleteTaskAsync(maCongViec);
                return Ok(new { message });
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = ex.Message, innerException = ex.InnerException?.Message });
            }
        }

        [HttpGet("bo-mon/{maBoMon}")]
        public async Task<IActionResult> GetTasksByBoMon(string maBoMon)
        {
            try
            {
                var tasks = await _congViecService.GetTasksByBoMonAsync(maBoMon);
                return Ok(tasks);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = $"Lỗi khi lấy danh sách công việc theo bộ môn: {ex.Message}" });
            }
        }

        [HttpGet("/api/NguoiDung/danh-sach")]
        public async Task<IActionResult> GetUsers()
        {
            try
            {
                var users = await _congViecService.GetAllUsersAsync();
                return Ok(users);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = $"Lỗi khi lấy danh sách người dùng: {ex.Message}" });
            }
        }

        [HttpPost("bao-cao-tien-do")]
        public async Task<IActionResult> CreateProgressReport([FromForm] CreateChiTietCongViecRequest request)
        {
            try
            {
                var message = await _congViecService.CreateProgressReportAsync(request);
                var maChiTietCongViec = message.Split("Mã: ")[1];
                return CreatedAtAction(nameof(CreateProgressReport), new { maChiTietCongViec }, new { message, maChiTietCongViec });
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = $"Lỗi khi tạo báo cáo tiến độ: {ex.Message}" });
            }
        }




        private async Task<string> SaveFile(IFormFile duongDanFile)
        {
            throw new NotImplementedException();
        }

        [HttpPut("bao-cao-tien-do/{maChiTietCongViec}")]
        public async Task<IActionResult> UpdateProgressReport(string maChiTietCongViec, [FromBody] UpdateChiTietCongViecRequest request)
        {
            try
            {
                var message = await _congViecService.UpdateProgressReportAsync(maChiTietCongViec, request);
                return Ok(new { message });
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = $"Lỗi khi cập nhật báo cáo tiến độ: {ex.Message}" });
            }
        }

        [HttpDelete("bao-cao-tien-do/{maChiTietCongViec}")]
        public async Task<IActionResult> DeleteProgressReport(string maChiTietCongViec)
        {
            try
            {
                var message = await _congViecService.DeleteProgressReportAsync(maChiTietCongViec);
                return Ok(new { message });
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = $"Lỗi khi xóa báo cáo tiến độ: {ex.Message}" });
            }
        }

        [HttpGet("bao-cao-tien-do/{maCongViec}")]
        public async Task<IActionResult> GetProgressReportsByTaskId(string maCongViec)
        {
            try
            {
                var progressReports = await _congViecService.GetProgressReportsByTaskIdAsync(maCongViec);
                return Ok(progressReports);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = $"Lỗi khi lấy danh sách báo cáo tiến độ: {ex.Message}" });
            }
        }

        [HttpGet("bao-cao-tien-do/chi-tiet/{maChiTietCongViec}")]
        public async Task<IActionResult> GetProgressReportById(string maChiTietCongViec)
        {
            try
            {
                var progressReport = await _congViecService.GetProgressReportByIdAsync(maChiTietCongViec);
                return Ok(progressReport);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = $"Lỗi khi lấy chi tiết báo cáo tiến độ: {ex.Message}" });
            }
        }

        [HttpPost("upload-file")]
        public async Task<IActionResult> UploadFile(IFormFile file)
        {
            try
            {
                if (file == null || file.Length == 0)
                {
                    return BadRequest(new { message = "Không có tệp được tải lên hoặc định dạng không hợp lệ." });
                }

                var allowedExtensions = new[] { ".pdf", ".doc", ".docx", ".jpg", ".jpeg", ".png" };
                var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
                if (!allowedExtensions.Contains(extension))
                {
                    return BadRequest(new { message = "Định dạng tệp không được hỗ trợ. Chỉ chấp nhận PDF, DOC, DOCX, JPG, JPEG, PNG." });
                }

                var uploadsFolder = Path.Combine(_environment.WebRootPath, "Uploads");
                if (!Directory.Exists(uploadsFolder))
                {
                    Directory.CreateDirectory(uploadsFolder);
                }

                var uniqueFileName = $"{Guid.NewGuid().ToString("N")}{extension}";
                var filePath = Path.Combine(uploadsFolder, uniqueFileName);

                using (var stream = new FileStream(filePath, FileMode.Create))
                {
                    await file.CopyToAsync(stream);
                }

                var relativePath = $"/Uploads/{uniqueFileName}";
                return Ok(new { filePath = relativePath });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = $"Lỗi khi tải lên tệp: {ex.Message}" });
            }
        }

        [HttpGet("thong-ke/tong-quan")]
        public async Task<IActionResult> GetThongKeTongQuan()
        {
            try
            {
                var stats = await _congViecService.GetThongKeTongQuanAsync();
                return Ok(stats);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = $"Lỗi khi lấy thống kê tổng quan: {ex.Message}" });
            }
        }

        [HttpGet("thong-ke/theo-nguoi-thuc-hien")]
        public async Task<IActionResult> GetThongKeTheoNguoiThucHien()
        {
            try
            {
                var stats = await _congViecService.GetThongKeTheoNguoiThucHienAsync();
                return Ok(stats);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = $"Lỗi khi lấy thống kê theo người thực hiện: {ex.Message}" });
            }
        }

        [HttpGet("thong-ke/danh-sach")]
        public async Task<IActionResult> GetThongKeDanhSach(
            [FromQuery] string quarter = "",
            [FromQuery] string month = "",
            [FromQuery] string year = "",
            [FromQuery] string nguoiThucHien = "",
            [FromQuery] string loaiCongViec = "")
        {
            try
            {
                var tasks = await _congViecService.GetThongKeDanhSachAsync(quarter, month, year, nguoiThucHien, loaiCongViec);
                return Ok(tasks);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = $"Lỗi khi lấy danh sách thống kê: {ex.Message}" });
            }
        }

        [HttpGet("thong-ke/export-excel")]
        public async Task<IActionResult> ExportThongKeToExcel(
            [FromQuery] string quarter = "",
            [FromQuery] string month = "",
            [FromQuery] string year = "",
            [FromQuery] string nguoiThucHien = "",
            [FromQuery] string loaiCongViec = "")
        {
            try
            {
                var fileBytes = await _congViecService.ExportThongKeToExcelAsync(quarter, month, year, nguoiThucHien, loaiCongViec);
                var fileName = $"ThongKeCongViec_{DateTime.Now:yyyyMMddHHmmss}.xlsx";
                return File(fileBytes, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", fileName);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = $"Lỗi khi xuất file Excel: {ex.Message}" });
            }
        }
        [HttpGet("theo-nguoi-dung/{maNguoiDung}")]
        public async Task<IActionResult> GetCongViecByNguoiDung(string maNguoiDung)
        {
            try
            {
                var tasks = await _congViecService.GetCongViecByNguoiDungAsync(maNguoiDung);
                if (tasks == null || !tasks.Any())
                {
                    return NotFound(new { message = "Không tìm thấy công việc nào cho người dùng này." });
                }
                return Ok(tasks);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = $"Lỗi khi lấy danh sách công việc: {ex.Message}" });
            }
        }
    }
}