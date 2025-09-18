using Microsoft.EntityFrameworkCore;
using Web_QL_HoatDong_Khoa_CNTT.Data;
using Web_QL_HoatDong_Khoa_CNTT.DTOs;
using Web_QL_HoatDong_Khoa_CNTT.Models;

namespace Web_QL_HoatDong_Khoa_CNTT.Services
{
    public class ThongBaoHanhChinhService
    {
        private readonly ApplicationDbContext _context;
        private readonly HttpClient _httpClient;
        private readonly IWebHostEnvironment _env;

        public ThongBaoHanhChinhService(ApplicationDbContext context, IHttpClientFactory httpClientFactory, IWebHostEnvironment env)
        {
            _context = context;
            _httpClient = httpClientFactory.CreateClient(); ;
            _env = env;
        }

        public async Task<PaginatedResult<ThongBaoHanhChinh>> GetAllThongBaoAsync(int page, int pageSize)
        {
            var query = _context.ThongBaoHanhChinh.AsQueryable();
            var totalItems = await query.CountAsync();

            var items = await query
                .OrderByDescending(t => t.NgayThongBao)
                .ThenByDescending(t => t.GioThongBao)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();

            return new PaginatedResult<ThongBaoHanhChinh>
            {
                Items = items,
                TotalItems = totalItems,
                Page = page,
                PageSize = pageSize
            };
        }


        public async Task<PaginatedResult<ThongBaoHanhChinh>> GetThongBaoByLoaiAsync(string loai, int page, int pageSize)
        {
            var query = _context.ThongBaoHanhChinh
                .Where(tb => tb.LoaiThongBao.ToLower() == loai.ToLower());

            var totalItems = await query.CountAsync();

            var items = await query
                .OrderByDescending(t => t.NgayThongBao)
                .ThenByDescending(t => t.GioThongBao)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();

            return new PaginatedResult<ThongBaoHanhChinh>
            {
                Items = items,
                TotalItems = totalItems,
                Page = page,
                PageSize = pageSize
            };
        }


        public async Task<ThongBaoHanhChinh> ThemThongBaoAsync(string tieuDe, string noiDung, string maNguoiGui, IFormFile? file)
        {
            if (string.IsNullOrEmpty(tieuDe) || string.IsNullOrEmpty(maNguoiGui))
                throw new ArgumentException("Tiêu đề và người gửi là bắt buộc.");

            string? tenFile = null;
            string? duongDan = null;
            IFormFile? savedFile = null;

            if (file != null)
            {
                var uploadPath = Path.Combine(_env.WebRootPath, "uploads");
                if (!Directory.Exists(uploadPath))
                    Directory.CreateDirectory(uploadPath);

                var safeFileName = Path.GetFileName(file.FileName); // tránh path injection
                var fileName = $"{Guid.NewGuid()}-{safeFileName}";

                var filePath = Path.Combine(uploadPath, fileName);

                using (var stream = new FileStream(filePath, FileMode.Create))
                {
                    await file.CopyToAsync(stream);
                }

                tenFile = file.FileName;
                duongDan = "/uploads/" + fileName;

                // Ghi đè để phân loại dùng file đã lưu
                savedFile = new FormFile(
                    baseStream: new FileStream(filePath, FileMode.Open, FileAccess.Read),
                    baseStreamOffset: 0,
                    length: file.Length,
                    name: "file",
                    fileName: file.FileName
                );
            }

            // Phân loại sau khi đã lưu file
            string loaiThongBao = await ClassifyAsync(noiDung, savedFile);

            var now = TimeZoneInfo.ConvertTimeFromUtc(DateTime.UtcNow, TimeZoneInfo.FindSystemTimeZoneById("SE Asia Standard Time"));

            var thongBao = new ThongBaoHanhChinh
            {
                TieuDe = tieuDe,
                NoiDung = noiDung,
                TenFile = tenFile,
                DuongDan = duongDan,
                NgayThongBao = DateOnly.FromDateTime(now),
                GioThongBao = now.TimeOfDay,
                TrangThaiDoc = false,
                LoaiThongBao = loaiThongBao,
                MaNguoiGui = maNguoiGui
            };

            _context.ThongBaoHanhChinh.Add(thongBao);
            await _context.SaveChangesAsync();

            return thongBao;
        }



        public async Task<string> ClassifyAsync(string? text, IFormFile? file)
        {
            using var content = new MultipartFormDataContent();

            if (file != null)
            {
                content.Add(new StreamContent(file.OpenReadStream()), "file", file.FileName);
                Console.Write("Received file:", file.FileName);
            }

            if (!string.IsNullOrEmpty(text))
            {
                content.Add(new StringContent(text), "text");
            }

            var response = await _httpClient.PostAsync("http://localhost:5000/predict", content);
            response.EnsureSuccessStatusCode();

            var json = await response.Content.ReadFromJsonAsync<ClassificationResponse>();
            return json?.Label ?? "Unknown";
        }

        public async Task<bool> CapNhatThongBaoAsync(CapNhatThongBaoDto dto)
        {
            var thongBao = await _context.ThongBaoHanhChinh
                .FirstOrDefaultAsync(tb => tb.MaThongBao == dto.MaThongBao);

            if (thongBao == null)
                throw new Exception("Thông báo không tồn tại.");

            if (thongBao.MaNguoiGui != dto.MaNguoiChinhSua)
                throw new UnauthorizedAccessException("Bạn không được phép chỉnh sửa thông báo này vì bạn không phải là người gửi.");

            // Cập nhật các trường được phép sửa
            thongBao.TieuDe = dto.TieuDe;
            thongBao.NoiDung = dto.NoiDung;
            thongBao.LoaiThongBao = dto.LoaiThongBao;

            await _context.SaveChangesAsync();
            return true;
        }


    }
}
