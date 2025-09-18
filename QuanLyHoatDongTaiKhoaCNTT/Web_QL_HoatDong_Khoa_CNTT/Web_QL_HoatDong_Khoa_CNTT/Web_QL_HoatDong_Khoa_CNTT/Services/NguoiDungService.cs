using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Cryptography;
using System.Text;
using System.Threading.Tasks;
using Web_QL_HoatDong_Khoa_CNTT.Data;
using Web_QL_HoatDong_Khoa_CNTT.DTOs;
using Web_QL_HoatDong_Khoa_CNTT.Models;
using Microsoft.Extensions.Caching.Memory;
using System.Globalization;
using Web_QL_HoatDong_Khoa_CNTT.Helper;
using Microsoft.AspNetCore.Mvc;

namespace Web_QL_HoatDong_Khoa_CNTT.Services
{
    public class NguoiDungService : INguoiDungService
    {
        private readonly ApplicationDbContext _context;
        private readonly IMemoryCache _cache;

        public NguoiDungService(ApplicationDbContext context, IMemoryCache cache)
        {
            _context = context ?? throw new ArgumentNullException(nameof(context));
            _cache = cache ?? throw new ArgumentNullException(nameof(cache));
        }

        public string HashPassword(string password)
        {
            using (var sha256 = SHA256.Create())
            {
                var hashBytes = sha256.ComputeHash(Encoding.UTF8.GetBytes(password));
                return Convert.ToBase64String(hashBytes);
            }
        }

        public async Task<IEnumerable<NguoiDungDto>> GetNguoiDungByTenBoMonAsync(string tenBoMon)
        {
            var users = await _context.NguoiDung
                .Join(_context.BoMon,
                      nguoiDung => nguoiDung.MaBoMon,
                      boMon => boMon.MaBoMon,
                      (nguoiDung, boMon) => new { NguoiDung = nguoiDung, BoMon = boMon })
                .Where(x => x.BoMon.TenBoMon.ToLower() == tenBoMon.ToLower())
                .Select(x => new NguoiDungDto
                {
                    MaNguoiDung = x.NguoiDung.MaNguoiDung,
                    HoTen = x.NguoiDung.HoTen,
                    SoDienThoai = x.NguoiDung.SoDienThoai,
                    Email = x.NguoiDung.Email,
                    NgaySinh = x.NguoiDung.NgaySinh,
                    CCCD = x.NguoiDung.CCCD,
                    MaDonVi = x.NguoiDung.MaDonVi,
                    MaBoMon = x.NguoiDung.MaBoMon,
                    TrangThaiTaiKhoan = x.NguoiDung.TrangThaiTaiKhoan,
                    MaVaiTro = x.NguoiDung.MaVaiTro,
                    GioiTinh = x.NguoiDung.GioiTinh,
                    TenBoMon = x.BoMon.TenBoMon
                })
                .ToListAsync();

            return users;
        }

        public async Task<NguoiDung> CapNhatNguoiDungAsync(UpdateUserDto nguoiDungCapNhat)
        {
            var existingUser = await _context.NguoiDung
                .FirstOrDefaultAsync(u => u.MaNguoiDung == nguoiDungCapNhat.MaNguoiDung);

            if (existingUser == null) return null;

            existingUser.HoTen = nguoiDungCapNhat.HoTen ?? existingUser.HoTen;
            existingUser.SoDienThoai = nguoiDungCapNhat.SoDienThoai ?? existingUser.SoDienThoai;
            existingUser.Email = nguoiDungCapNhat.Email ?? existingUser.Email;
            existingUser.NgaySinh = nguoiDungCapNhat.NgaySinh.HasValue
                ? DateOnly.FromDateTime(nguoiDungCapNhat.NgaySinh.Value)
                : existingUser.NgaySinh;
            existingUser.CCCD = nguoiDungCapNhat.CCCD ?? existingUser.CCCD;
            existingUser.GioiTinh = nguoiDungCapNhat.GioiTinh ?? existingUser.GioiTinh;
            existingUser.MaDonVi = nguoiDungCapNhat.MaDonVi ?? existingUser.MaDonVi;
            existingUser.MaVaiTro = nguoiDungCapNhat.MaVaiTro ?? existingUser.MaVaiTro;
            existingUser.MaBoMon = nguoiDungCapNhat.MaBoMon ?? existingUser.MaBoMon;

            await _context.SaveChangesAsync();
            return existingUser;
        }

        public async Task<bool> DoiTrangThaiAsync(string maNguoiDung)
        {
            var user = await _context.NguoiDung.FirstOrDefaultAsync(x => x.MaNguoiDung == maNguoiDung);
            if (user == null) return false;

            user.TrangThaiTaiKhoan = !user.TrangThaiTaiKhoan;
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<bool> ResetMatKhauAsync(string maNguoiDung)
        {
            var user = await _context.NguoiDung.FirstOrDefaultAsync(x => x.MaNguoiDung == maNguoiDung);
            if (user == null) return false;

            string defaultPassword = "123";
            user.MatKhau = HashPassword(defaultPassword);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<List<XemNguoiDungDTO>> GetDanhSachNguoiDungAsync()
        {
            var danhSach = await _context.NguoiDung
                .Include(nd => nd.VaiTro)
                .Include(nd => nd.DonViToChuc)
                .Include(nd => nd.BoMon)
                .ToListAsync();

            var result = danhSach.Select(nd =>
            {
                var trangThaiEnum = (TrangThaiTaiKhoan)(nd.TrangThaiTaiKhoan ? 1 : 0);
                return new XemNguoiDungDTO
                {
                    MaNguoiDung = nd.MaNguoiDung,
                    HoTen = nd.HoTen,
                    SoDienThoai = nd.SoDienThoai,
                    Email = nd.Email,
                    NgaySinh = nd.NgaySinh.ToString("yyyy-MM-dd"),
                    CCCD = nd.CCCD,
                    TenDonVi = nd.DonViToChuc?.TenDonVi,
                    TenBoMon = nd.BoMon?.TenBoMon,
                    TenVaiTro = nd.VaiTro?.TenVaiTro,
                    TrangThaiTaiKhoan = EnumHelper.GetEnumMemberValue(trangThaiEnum),
                    GioiTinh = nd.GioiTinh
                };
            }).ToList();

            return result;
        }

        public async Task<List<DanhSachNguoiDungDTO>> GetDanhSachNguoiDungVoiMaAsync()
        {
            try
            {
                var danhSach = await _context.NguoiDung.ToListAsync();
                var result = danhSach.Select(nd => new DanhSachNguoiDungDTO
                {
                    MaNguoiDung = nd.MaNguoiDung,
                    HoTen = nd.HoTen
                }).ToList();
                return result;
            }
            catch (Exception ex)
            {
                throw new Exception("Lỗi khi lấy dữ liệu NguoiDung: " + ex.Message, ex);
            }
        }


        public async Task<object> CreateNguoiDungAsync(NguoiDungDTO dto)
        {
            var last = await _context.NguoiDung
                .OrderByDescending(nd => nd.MaNguoiDung)
                .FirstOrDefaultAsync();

            string newMaNguoiDung = "ND" + (last != null ? (int.Parse(last.MaNguoiDung.Substring(2)) + 1).ToString("D4") : "0001");

            DateOnly parsedDate;
            try
            {
                parsedDate = DateOnly.ParseExact(dto.NgaySinh, "yyyy-MM-dd", CultureInfo.InvariantCulture);
            }
            catch (FormatException ex)
            {
                throw new Exception("Ngày sinh không hợp lệ. Vui lòng nhập theo định dạng yyyy-MM-dd.", ex);
            }

            var enumValue = EnumHelper.ParseEnumFromEnumMemberValue<TrangThaiTaiKhoan>(dto.TrangThaiTaiKhoan);
            if (enumValue == null)
            {
                throw new Exception("Trạng thái tài khoản không hợp lệ.");
            }

            var nguoiDung = new NguoiDung
            {
                MaNguoiDung = newMaNguoiDung,
                HoTen = dto.HoTen,
                SoDienThoai = dto.SoDienThoai,
                Email = dto.Email,
                NgaySinh = parsedDate,
                CCCD = dto.CCCD,
                MaDonVi = string.IsNullOrEmpty(dto.MaDonVi) ? null : dto.MaDonVi,
                MaBoMon = string.IsNullOrEmpty(dto.MaBoMon) ? null : dto.MaBoMon,
                MaVaiTro = dto.MaVaiTro,
                TrangThaiTaiKhoan = enumValue == TrangThaiTaiKhoan.DangHoatDong,
                MatKhau = HashPassword(dto.MatKhau),
                GioiTinh = dto.GioiTinh
            };

            _context.NguoiDung.Add(nguoiDung);
            await _context.SaveChangesAsync();
            return newMaNguoiDung;
        }

        public async Task<NguoiDungDTO> GetNguoiDungByMaNguoiDungAsync(string maNguoiDung)
        {
            var nguoiDung = await _context.NguoiDung
                .FirstOrDefaultAsync(nd => nd.MaNguoiDung == maNguoiDung);

            if (nguoiDung == null) return null;

            var trangThaiEnum = (TrangThaiTaiKhoan)(nguoiDung.TrangThaiTaiKhoan ? 1 : 0);
            return new NguoiDungDTO
            {
                HoTen = nguoiDung.HoTen,
                SoDienThoai = nguoiDung.SoDienThoai,
                Email = nguoiDung.Email,
                NgaySinh = nguoiDung.NgaySinh.ToString("yyyy-MM-dd"),
                CCCD = nguoiDung.CCCD,
                MaDonVi = nguoiDung.MaDonVi,
                MaBoMon = nguoiDung.MaBoMon,
                MaVaiTro = nguoiDung.MaVaiTro,
                TrangThaiTaiKhoan = EnumHelper.GetEnumMemberValue(trangThaiEnum),
                GioiTinh = nguoiDung.GioiTinh
            };
        }

        public async Task<NguoiDung> GetNguoiDungByEmailAsync(string email)
        {
            return await _context.NguoiDung
                .FirstOrDefaultAsync(nd => EF.Functions.Collate(nd.Email, "SQL_Latin1_General_CP1_CI_AS") == email);
        }

        public void SaveOtpToCache(string email, string otp)
        {
            var expirationTime = TimeSpan.FromMinutes(5);
            _cache.Set(email, new OtpRecord { Otp = otp, Timestamp = DateTime.Now }, expirationTime);
        }

        public async Task<bool> ValidateOtpAsync(string email, string otp)
        {
            if (_cache.TryGetValue(email, out OtpRecord storedOtp))
            {
                if (storedOtp.Otp == otp && storedOtp.Timestamp.AddMinutes(5) > DateTime.Now)
                {
                    return true;
                }
            }
            return false;
        }

        public async Task<bool> UpdateNguoiDungAsync(string maNguoiDung, NguoiDungUpdateDTO updatedDto)
        {
            var nguoiDung = await _context.NguoiDung
                .FirstOrDefaultAsync(nd => nd.MaNguoiDung == maNguoiDung);

            if (nguoiDung == null) return false;

            nguoiDung.HoTen = updatedDto.HoTen ?? nguoiDung.HoTen;
            nguoiDung.Email = updatedDto.Email ?? nguoiDung.Email;
            nguoiDung.SoDienThoai = updatedDto.SoDienThoai ?? nguoiDung.SoDienThoai;

            try
            {
                nguoiDung.NgaySinh = DateOnly.ParseExact(updatedDto.NgaySinh, "yyyy-MM-dd", CultureInfo.InvariantCulture);
            }
            catch (FormatException ex)
            {
                throw new Exception("Ngày sinh không hợp lệ. Vui lòng nhập theo định dạng yyyy-MM-dd.", ex);
            }

            nguoiDung.CCCD = updatedDto.CCCD ?? nguoiDung.CCCD;
            nguoiDung.MaDonVi = updatedDto.MaDonVi ?? nguoiDung.MaDonVi;
            nguoiDung.MaBoMon = updatedDto.MaBoMon ?? nguoiDung.MaBoMon;

            if (!string.IsNullOrEmpty(updatedDto.TrangThaiTaiKhoan))
            {
                var enumValue = EnumHelper.ParseEnumFromEnumMemberValue<TrangThaiTaiKhoan>(updatedDto.TrangThaiTaiKhoan);
                if (enumValue != null)
                {
                    nguoiDung.TrangThaiTaiKhoan = enumValue == TrangThaiTaiKhoan.DangHoatDong;
                }
                else
                {
                    throw new Exception("Trạng thái tài khoản không hợp lệ.");
                }
            }

            nguoiDung.MaVaiTro = updatedDto.MaVaiTro ?? nguoiDung.MaVaiTro;
            nguoiDung.GioiTinh = updatedDto.GioiTinh ?? nguoiDung.GioiTinh;

            _context.NguoiDung.Update(nguoiDung);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<bool> UpdateNguoiDungAsync01(string maNguoiDung, NguoiDungUpdate_DTO updatedDto)
        {
            var nguoiDung = await _context.NguoiDung
                .FirstOrDefaultAsync(nd => nd.MaNguoiDung == maNguoiDung);

            if (nguoiDung == null)
            {
                return false; // Người dùng không tồn tại
            }

            // Cập nhật thông tin người dùng từ DTO
            nguoiDung.HoTen = updatedDto.HoTen ?? nguoiDung.HoTen;
            nguoiDung.Email = updatedDto.Email ?? nguoiDung.Email;
            nguoiDung.SoDienThoai = updatedDto.SoDienThoai ?? nguoiDung.SoDienThoai;

            // Chuyển ngày sinh từ chuỗi thành DateOnly
            DateOnly parsedDate;
            try
            {
                parsedDate = DateOnly.ParseExact(updatedDto.NgaySinh, "yyyy-MM-dd", CultureInfo.InvariantCulture);
                nguoiDung.NgaySinh = parsedDate;
            }
            catch (FormatException ex)
            {
                throw new Exception("Ngày sinh không hợp lệ. Vui lòng nhập theo định dạng yyyy-MM-dd.", ex);
            }

            nguoiDung.CCCD = updatedDto.CCCD ?? nguoiDung.CCCD;
            nguoiDung.GioiTinh = updatedDto.GioiTinh ?? nguoiDung.GioiTinh;

            // Lưu thay đổi vào cơ sở dữ liệu
            _context.NguoiDung.Update(nguoiDung);
            await _context.SaveChangesAsync();

            return true; // Cập nhật thành công
        }

        public async Task<NguoiDung_Dto?> GetNguoiDungByEmail(string email)
        {
            var user = await _context.NguoiDung
                .Include(nd => nd.VaiTro)
                .Include(nd => nd.DonViToChuc)
                .Include(nd => nd.BoMon)
                .FirstOrDefaultAsync(nd => nd.Email == email);

            if (user == null) return null;

            return new NguoiDung_Dto
            {
                MaNguoiDung = user.MaNguoiDung,
                HoTen = user.HoTen,
                Email = user.Email,
                SoDienThoai = user.SoDienThoai,
                NgaySinh = user.NgaySinh,
                GioiTinh = user.GioiTinh,
                CCCD = user.CCCD,
                MaDonVi = user.MaDonVi,
                TenDonVi = user.DonViToChuc?.TenDonVi,
                MaBoMon = user.MaBoMon,
                TenBoMon = user.BoMon?.TenBoMon,
                MaVaiTro = user.MaVaiTro,
                TenVaiTro = user.VaiTro?.TenVaiTro,
                TrangThaiTaiKhoan = user.TrangThaiTaiKhoan
            };
        }

        public List<string> GoiYEmail(string query)
        {
            if (string.IsNullOrWhiteSpace(query)) return new List<string>();

            return _context.NguoiDung
                .Where(nd => nd.Email.Contains(query))
                .Select(nd => nd.Email)
                .Distinct()
                .Take(10)
                .ToList();
        }

        public async Task<List<NguoiDungPhanCongDTO>> GetAllNguoiDungAsync()
        {
            return await _context.NguoiDung
                .AsNoTracking()
                .Select(nd => new NguoiDungPhanCongDTO
                {
                    MaNguoiDung = nd.MaNguoiDung,
                    HoTen = nd.HoTen,
                    SoDienThoai = nd.SoDienThoai,
                    Email = nd.Email,
                    NgaySinh = nd.NgaySinh,
                    CCCD = nd.CCCD,
                    MaDonVi = nd.MaDonVi,
                    MaBoMon = nd.MaBoMon,
                    TrangThaiTaiKhoan = nd.TrangThaiTaiKhoan,
                    MaVaiTro = nd.MaVaiTro,
                    GioiTinh = nd.GioiTinh
                })
                .ToListAsync();
        }

        public string GetMaNguoiDungByHoTen(string hoTen)
        {
            var nguoiDung = _context.NguoiDung
                .FirstOrDefault(nd => nd.HoTen == hoTen);

            return nguoiDung?.MaNguoiDung;
        }

        public async Task<List<NguoiDungDto>> GetNguoiDungByBoMonAsync(string maBoMon)
        {
            // Kiểm tra xem bộ môn có tồn tại không
            var boMonExists = await _context.BoMon.AnyAsync(b => b.MaBoMon == maBoMon);
            if (!boMonExists)
            {
                throw new KeyNotFoundException($"Bộ môn với mã {maBoMon} không tồn tại.");
            }

            var nguoiDungList = await _context.NguoiDung
                .Where(nd => nd.MaBoMon == maBoMon)
                .Include(nd => nd.BoMon)
                .Include(nd => nd.DonViToChuc)
                .Include(nd => nd.VaiTro)
                .Select(nd => new NguoiDungDto
                {
                    MaNguoiDung = nd.MaNguoiDung,
                    HoTen = nd.HoTen,
                    SoDienThoai = nd.SoDienThoai,
                    Email = nd.Email,
                    NgaySinh = nd.NgaySinh,
                    CCCD = nd.CCCD,
                    MaDonVi = nd.MaDonVi,
                    MaBoMon = nd.MaBoMon,
                    TrangThaiTaiKhoan = nd.TrangThaiTaiKhoan,
                    MaVaiTro = nd.MaVaiTro,
                    GioiTinh = nd.GioiTinh,
                    TenBoMon = nd.BoMon != null ? nd.BoMon.TenBoMon : null
                })
                .ToListAsync();

            return nguoiDungList;
        }

        public async Task<PagedResult<XemNguoiDungDTO>> GetNguoiDungTheoTrangAsync(int pageNumber, int pageSize = 50)
        {
            if (pageNumber <= 0) pageNumber = 1;

            var query = _context.NguoiDung
                .Include(nd => nd.VaiTro)
                .Include(nd => nd.DonViToChuc)
                .Include(nd => nd.BoMon);

            var totalRecords = await query.CountAsync();

            var users = await query
                .OrderBy(nd => nd.MaNguoiDung) // sắp xếp ổn định
                .Skip((pageNumber - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();

            var result = users.Select(nd =>
            {
                var trangThaiEnum = (TrangThaiTaiKhoan)(nd.TrangThaiTaiKhoan ? 1 : 0);
                return new XemNguoiDungDTO
                {
                    MaNguoiDung = nd.MaNguoiDung,
                    HoTen = nd.HoTen,
                    SoDienThoai = nd.SoDienThoai,
                    Email = nd.Email,
                    NgaySinh = nd.NgaySinh.ToString("yyyy-MM-dd"),
                    CCCD = nd.CCCD,
                    TenDonVi = nd.DonViToChuc?.TenDonVi,
                    TenBoMon = nd.BoMon?.TenBoMon,
                    TenVaiTro = nd.VaiTro?.TenVaiTro,
                    TrangThaiTaiKhoan = EnumHelper.GetEnumMemberValue(trangThaiEnum),
                    GioiTinh = nd.GioiTinh
                };
            }).ToList();

            return new PagedResult<XemNguoiDungDTO>
            {
                PageNumber = pageNumber,
                PageSize = pageSize,
                TotalRecords = totalRecords,
                Data = result
            };
        }
    }
}