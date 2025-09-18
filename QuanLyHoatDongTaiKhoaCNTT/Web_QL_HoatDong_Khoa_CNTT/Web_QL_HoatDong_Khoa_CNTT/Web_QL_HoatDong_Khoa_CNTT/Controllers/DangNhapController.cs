using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using Web_QL_HoatDong_Khoa_CNTT.Data;
using Web_QL_HoatDong_Khoa_CNTT.DTOs;

namespace Web_QL_HoatDong_Khoa_CNTT.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class DangNhapController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly IConfiguration _configuration;

        public DangNhapController(ApplicationDbContext context, IConfiguration configuration)
        {
            _context = context;
            _configuration = configuration;
        }

        [HttpPost("login")]
        public IActionResult Login([FromBody] LoginModel login)
        {
            var user = _context.NguoiDung
                        .Include(nd => nd.VaiTro)
                        .FirstOrDefault(nd => nd.MaNguoiDung == login.Username);

            if (user == null || user.MatKhau != HashPassword(login.Password))
            {
                return Unauthorized(new { message = "Tên đăng nhập hoặc mật khẩu không đúng" });
            }

            // Tạo JWT token
            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, user.MaNguoiDung),
                new Claim(ClaimTypes.Name, user.HoTen),
                new Claim("email", user.Email),
                new Claim("sodienthoai", user.SoDienThoai),
                new Claim("cccd", user.CCCD),
                new Claim("ngaysinh", user.NgaySinh.ToString("yyyy-MM-dd")),
                new Claim("madonvi", user.MaDonVi),
                new Claim("mabomon", user.MaBoMon),
                new Claim("trangthaitaikhoan", user.TrangThaiTaiKhoan.ToString().ToLower()),
                new Claim(ClaimTypes.Role, user.MaVaiTro)
            };

            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_configuration["Jwt:SecretKey"]));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var token = new JwtSecurityToken(
                issuer: _configuration["Jwt:Issuer"],
                audience: _configuration["Jwt:Audience"],
                claims: claims,
                expires: DateTime.Now.AddMinutes(180),
                signingCredentials: creds
            );

            return Ok(new
            {
                token = new JwtSecurityTokenHandler().WriteToken(token),
                hoten = user.HoTen,
                vaitro = user.MaVaiTro
            });
        }


        private string HashPassword(string password)
        {
            using (var sha256 = SHA256.Create())
            {
                var hashBytes = sha256.ComputeHash(Encoding.UTF8.GetBytes(password));
                return Convert.ToBase64String(hashBytes);
            }
        }

    }
}
