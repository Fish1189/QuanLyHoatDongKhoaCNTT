using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Web_QL_HoatDong_Khoa_CNTT.Data;
using Web_QL_HoatDong_Khoa_CNTT.DTOs;
using Web_QL_HoatDong_Khoa_CNTT.Models;

namespace Web_QL_HoatDong_Khoa_CNTT.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ThongBaoController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public ThongBaoController(ApplicationDbContext context)
        {
            _context = context;
        }
        [HttpGet("danhsach/{maNguoiDung}")]
        public async Task<IActionResult> GetThongBaoDanhSach(string maNguoiDung)
        {
            var thongBaos = await _context.ThongBao
                .Join(
                    _context.ChiTietThongBao,
                    tb => tb.MaThongBao,
                    cttb => cttb.MaThongBao,
                    (tb, cttb) => new { tb, cttb }
                )
                .Join(
                    _context.NguoiDung,
                    combined => combined.tb.NguoiGui,
                    nd => nd.MaNguoiDung,
                    (combined, nguoiGui) => new { combined.tb, combined.cttb, nguoiGui }
                )
                .Where(x => x.cttb.MaNguoiDung == maNguoiDung)
                .OrderByDescending(x => x.tb.MaThongBao)
                .Select(x => new
                {
                    x.tb.MaThongBao,
                    x.tb.TieuDe,
                    x.tb.TaiLieu,
                    x.tb.NoiDung,
                    x.tb.LoaiThongBao.TenLoaiThongBao,
                    x.tb.NgayGui,
                    TenNguoiGui = x.nguoiGui.HoTen,
                    x.cttb.ThoiGianXem,
                    x.cttb.TrangThaiXem
                })
                .ToListAsync();

            if (thongBaos == null || !thongBaos.Any())
            {
                return NotFound();
            }

            return Ok(thongBaos);
        }
        [HttpPost("guithongbao")]
        [RequestSizeLimit(10_000_000)] // Giới hạn 10MB nếu cần
        public async Task<IActionResult> GuiThongBao([FromForm] GuiThongBaoFormData thongBaoDto)
        {
            if (thongBaoDto == null)
                return BadRequest("Thông tin không hợp lệ.");

            // Lấy tất cả người dùng trong database
            var danhSachNguoiNhan = await _context.NguoiDung
                                                 .Where(nguoiDung => nguoiDung.TrangThaiTaiKhoan == true) // Lọc người dùng hoạt động nếu cần
                                                 .Select(nguoiDung => nguoiDung.MaNguoiDung)
                                                 .ToListAsync();

            if (!danhSachNguoiNhan.Any())
                return BadRequest("Không có người nhận hợp lệ.");

            // Tạo mã TB mới
            var last = await _context.ThongBao.OrderByDescending(tb => tb.MaThongBao).FirstOrDefaultAsync();
            string newMa = "TB" + ((last != null ? (int.Parse(last.MaThongBao.Substring(2)) + 1) : 1).ToString("D3"));

            // Lưu file nếu có
            string? filePath = null;
            if (thongBaoDto.TaiLieu != null && thongBaoDto.TaiLieu.Length > 0)
            {
                string uploads = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot/tailieuthongbao");
                Directory.CreateDirectory(uploads);
                string fileName = $"{newMa}_{thongBaoDto.TaiLieu.FileName}";
                string path = Path.Combine(uploads, fileName);

                using (var stream = new FileStream(path, FileMode.Create))
                {
                    await thongBaoDto.TaiLieu.CopyToAsync(stream);
                }
                filePath = "/tailieuthongbao/" + fileName;
            }

            // Thêm ThongBao
            var tb = new ThongBao
            {
                MaThongBao = newMa,
                TieuDe = thongBaoDto.TieuDe,
                NoiDung = thongBaoDto.NoiDung,
                MaLoaiThongBao = thongBaoDto.LoaiThongBaoId,
                TaiLieu = filePath,
                NguoiGui = thongBaoDto.MaNguoiGui,
                NgayGui = DateTime.Now
            };
            _context.ThongBao.Add(tb);

            // Thêm ChiTietThongBao cho tất cả người dùng
            foreach (var nguoiNhan in danhSachNguoiNhan)
            {
                _context.ChiTietThongBao.Add(new ChiTietThongBao
                {
                    MaThongBao = newMa,
                    MaNguoiDung = nguoiNhan,
                    TrangThaiXem = false
                });
            }

            await _context.SaveChangesAsync();
            return Ok(new { message = "Gửi thành công", maTB = newMa });
        }


        [HttpPut("capnhattrangthai/{maThongBao}")]
        public async Task<IActionResult> CapNhatTrangThaiXem(string maThongBao, [FromBody] CapNhatTrangThaiRequest request)
        {
            var maNguoiDung = request.MaNguoiDung ?? HttpContext.User.FindFirst("MaNguoiDung")?.Value;
            if (string.IsNullOrEmpty(maNguoiDung)) return Unauthorized();

            var ct = await _context.ChiTietThongBao
                .FirstOrDefaultAsync(c => c.MaThongBao == maThongBao && c.MaNguoiDung == maNguoiDung);

            if (ct == null) return NotFound();

            ct.TrangThaiXem = true;
            ct.ThoiGianXem = DateTime.Now;
            await _context.SaveChangesAsync();

            return Ok();
        }

        public class CapNhatTrangThaiRequest
        {
            public string MaNguoiDung { get; set; }
        }
        // GET: api/LoaiThongBao
        [HttpGet("danhsachloaithongbao")]
        public async Task<IActionResult> GetAllLoaiThongBao()
        {
            var loaiThongBaos = await _context.LoaiThongBao
                .Select(l => new
                {
                    l.MaLoaiThongBao,
                    l.TenLoaiThongBao
                })
                .ToListAsync();

            return Ok(loaiThongBaos);
        }
        [HttpPut]
        [Route("CapNhatLoaiThongBao")]
        public IActionResult UpdateLoaiThongBao([FromBody] CapNhatLoaiThongBao model)
        {
            var loai = _context.LoaiThongBao.FirstOrDefault(x => x.MaLoaiThongBao == model.MaLoaiThongBao);
            if (loai == null)
                return NotFound("Không tìm thấy loại thông báo.");

            loai.TenLoaiThongBao = model.TenLoaiThongBao;
            _context.SaveChanges();

            return Ok("Cập nhật thành công.");
        }
        [HttpPost("ThemLoaiThongBao")]
        public async Task<IActionResult> ThemLoaiThongBao([FromBody] ThemLoaiThongBao dto)
        {
            if (dto == null || string.IsNullOrWhiteSpace(dto.TenLoaiThongBao))
            {
                return BadRequest("Tên loại thông báo không được để trống.");
            }

            string maxMa = await _context.LoaiThongBao
                    .OrderByDescending(x => x.MaLoaiThongBao)
                    .Select(x => x.MaLoaiThongBao)
                    .FirstOrDefaultAsync();

            int nextNumber = 1;
            string prefix = "LTB";

            if (!string.IsNullOrEmpty(maxMa) && maxMa.StartsWith(prefix))
            {
                string numberPart = maxMa.Substring(prefix.Length);
                if (int.TryParse(numberPart, out int num))
                {
                    nextNumber = num + 1;
                }
            }

            var loaiThongBao = new LoaiThongBao
            {
                MaLoaiThongBao = prefix + nextNumber.ToString("D2"),
                TenLoaiThongBao = dto.TenLoaiThongBao
            };

            _context.LoaiThongBao.Add(loaiThongBao);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(ThemLoaiThongBao), new { id = loaiThongBao.MaLoaiThongBao }, loaiThongBao);
        }

    }
}
