create database QL_HoatDong_KhoaCNTT1
go
use QL_HoatDong_KhoaCNTT1
go
CREATE TABLE DonViToChuc (
    MaDonVi VARCHAR(50) CONSTRAINT PK_DonViToChuc PRIMARY KEY,
    TenDonVi NVARCHAR(255)
);

CREATE TABLE BoMon (
    MaBoMon VARCHAR(50) CONSTRAINT PK_BoMon PRIMARY KEY,
    TenBoMon NVARCHAR(255)
);

CREATE TABLE VaiTro (
    MaVaiTro VARCHAR(50) CONSTRAINT PK_VaiTro PRIMARY KEY,
    TenVaiTro NVARCHAR(255)
);

CREATE TABLE NguoiDung (
    MaNguoiDung VARCHAR(50) CONSTRAINT PK_NguoiDung PRIMARY KEY,
    HoTen NVARCHAR(255),
    SoDienThoai VARCHAR(20),
    Email VARCHAR(100),
    NgaySinh DATE,
    CCCD VARCHAR(20),
    MaDonVi VARCHAR(50),
    MaBoMon VARCHAR(50),
    TrangThaiTaiKhoan BIT,
    MatKhau VARCHAR(100),
    MaVaiTro VARCHAR(50),
    GioiTinh NVARCHAR(10),
    CONSTRAINT FK_NguoiDung_DonViToChuc FOREIGN KEY (MaDonVi) REFERENCES DonViToChuc(MaDonVi),
    CONSTRAINT FK_NguoiDung_BoMon FOREIGN KEY (MaBoMon) REFERENCES BoMon(MaBoMon),
    CONSTRAINT FK_NguoiDung_VaiTro FOREIGN KEY (MaVaiTro) REFERENCES VaiTro(MaVaiTro)
);

CREATE TABLE HoSo (
    MaTaiLieu VARCHAR(50) CONSTRAINT PK_HoSo PRIMARY KEY,
    TieuDe NVARCHAR(255),
    MoTa NVARCHAR(MAX),
    TaiFile VARCHAR(255),
    NgayPheDuyet DATE,
    NguoiTao VARCHAR(50),
    CONSTRAINT FK_HoSo_NguoiDung FOREIGN KEY (NguoiTao) REFERENCES NguoiDung(MaNguoiDung)
);

CREATE TABLE ChiTietHoSo (
    MaNguoiDung VARCHAR(50),
    MaTaiLieu VARCHAR(50),
    TrangThai BIT,
    CONSTRAINT PK_ChiTietHoSo PRIMARY KEY (MaNguoiDung, MaTaiLieu),
    CONSTRAINT FK_ChiTietHoSo_NguoiDung FOREIGN KEY (MaNguoiDung) REFERENCES NguoiDung(MaNguoiDung),
    CONSTRAINT FK_ChiTietHoSo_HoSo FOREIGN KEY (MaTaiLieu) REFERENCES HoSo(MaTaiLieu)
);

CREATE TABLE DeXuatCongViec (
    MaDeXuatCongViec VARCHAR(50) CONSTRAINT PK_DeXuatCongViec PRIMARY KEY,
    TieuDe NVARCHAR(255),
    NoiDung NVARCHAR(MAX),
    NgayGui DATE,
    Cap NVARCHAR(100),
    NguoiGui VARCHAR(50),
	GioGui Time,
    CONSTRAINT FK_DeXuatCongViec_NguoiGui FOREIGN KEY (NguoiGui) REFERENCES NguoiDung(MaNguoiDung)
);

CREATE TABLE ChiTietDeXuatCongViec (
    MaChiTiet VARCHAR(50) CONSTRAINT PK_ChiTietDeXuatCongViec PRIMARY KEY,
    MaDeXuatCongViec VARCHAR(50),
    NgayDuyet DATE,
    TrangThaiDuyet INT,
	GioDuyet Time,
	LyDo NVARCHAR(255), 
    CONSTRAINT FK_CTDeXuatCongViec FOREIGN KEY (MaDeXuatCongViec) REFERENCES DeXuatCongViec(MaDeXuatCongViec)
);

CREATE TABLE NhomThucHien (
    MaNhom VARCHAR(50) CONSTRAINT PK_NhomThucHien PRIMARY KEY,
    TruongNhom VARCHAR(50),
    MaDeXuatCongViec VARCHAR(50),
    CONSTRAINT FK_TruongNhom FOREIGN KEY (TruongNhom) REFERENCES NguoiDung(MaNguoiDung),
    CONSTRAINT FK_Nhom_DXCV FOREIGN KEY (MaDeXuatCongViec) REFERENCES DeXuatCongViec(MaDeXuatCongViec)
);

CREATE TABLE ChiTietNhomThucHien (
    MaChiTietNhom VARCHAR(50) CONSTRAINT PK_CT_NhomThucHien PRIMARY KEY,
    MaNhom VARCHAR(50),
    ThanhVienNhom VARCHAR(50),
    CONSTRAINT FK_CT_Nhom FOREIGN KEY (MaNhom) REFERENCES NhomThucHien(MaNhom),
    CONSTRAINT FK_CT_NguoiDung FOREIGN KEY (ThanhVienNhom) REFERENCES NguoiDung(MaNguoiDung)
);

CREATE TABLE DeXuatHoSo (
    MaDeXuatHoSo VARCHAR(50) CONSTRAINT PK_DeXuatHoSo PRIMARY KEY,
    TieuDe NVARCHAR(255),
    NoiDung NVARCHAR(MAX),
    NgayGui DATE,
    Cap NVARCHAR(100),
    NguoiGui VARCHAR(50),
	GioGui Time,
    CONSTRAINT FK_DXHoSo_NguoiGui FOREIGN KEY (NguoiGui) REFERENCES NguoiDung(MaNguoiDung)
);

CREATE TABLE ChiTietDeXuatHoSo (
    MaChiTiet VARCHAR(50) CONSTRAINT PK_ChiTietDeXuatHoSo PRIMARY KEY,
    MaDeXuatHoSo VARCHAR(50),
    NgayDuyet DATE,
    TrangThaiDuyet INT,
	GioDuyet Time,
	LyDo NVARCHAR(255), 
    CONSTRAINT FK_CTDeXuatHoSo FOREIGN KEY (MaDeXuatHoSo) REFERENCES DeXuatHoSo(MaDeXuatHoSo)
);

CREATE TABLE HoSoDinhKem (
    MaHoSo INT IDENTITY PRIMARY KEY,
    MaDeXuatHoSo VARCHAR(50),
    TenTapTin NVARCHAR(255),
    DuongDan NVARCHAR(500),
    CONSTRAINT FK_HoSo_DXHoSo FOREIGN KEY (MaDeXuatHoSo) REFERENCES DeXuatHoSo(MaDeXuatHoSo)
);


CREATE TABLE CongViec (
    MaCongViec VARCHAR(50) CONSTRAINT PK_CongViec PRIMARY KEY,
    TieuDe NVARCHAR(255),
    MoTa NVARCHAR(MAX),
    NgayGiao DATE,
    NguoiGiao VARCHAR(50),
	MaBoMon VARCHAR(50) NULL,
    CONSTRAINT FK_CongViec_NguoiGiao FOREIGN KEY (NguoiGiao) REFERENCES NguoiDung(MaNguoiDung),
	CONSTRAINT FK_CongViec_BoMon FOREIGN KEY (MaBoMon) REFERENCES BoMon(MaBoMon)
);

CREATE TABLE ChiTietCongViec (
    MaChiTietCongViec VARCHAR(50) CONSTRAINT PK_ChiTietCongViec PRIMARY KEY,
    TrangThai BIT,
    TienDo NVARCHAR(MAX),
	PhanTramHoanThanh INT,
	DuongDanFile NVARCHAR(255),
	GiaiDoan NVARCHAR(100),
	MaCongViec VARCHAR(50),
    CONSTRAINT FK_ChiTietCongViec_CongViec FOREIGN KEY (MaCongViec) REFERENCES CongViec(MaCongViec) ON DELETE CASCADE
);

CREATE TABLE LoaiThongBao (
    MaLoaiThongBao VARCHAR(50) CONSTRAINT PK_LoaiThongBao PRIMARY KEY,
    TenLoaiThongBao NVARCHAR(255)
);

CREATE TABLE ThongBao (
    MaThongBao VARCHAR(50) CONSTRAINT PK_ThongBao PRIMARY KEY,
    MaLoaiThongBao VARCHAR(50),
    TieuDe NVARCHAR(255),
    TaiLieu VARCHAR(255),
    NoiDung NVARCHAR(MAX),
    NgayGui DATE,
    NguoiGui VARCHAR(50),
    CONSTRAINT FK_ThongBao_LoaiThongBao FOREIGN KEY (MaLoaiThongBao) REFERENCES LoaiThongBao(MaLoaiThongBao),
    CONSTRAINT FK_ThongBao_NguoiDung FOREIGN KEY (NguoiGui) REFERENCES NguoiDung(MaNguoiDung)
);

CREATE TABLE ChiTietThongBao (
    MaThongBao VARCHAR(50),
    MaNguoiDung VARCHAR(50),
    ThoiGianXem DATE,
    TrangThaiXem BIT,
    CONSTRAINT PK_ChiTietThongBao PRIMARY KEY (MaThongBao, MaNguoiDung),
    CONSTRAINT FK_ChiTietThongBao_ThongBao FOREIGN KEY (MaThongBao) REFERENCES ThongBao(MaThongBao),
    CONSTRAINT FK_ChiTietThongBao_NguoiDung FOREIGN KEY (MaNguoiDung) REFERENCES NguoiDung(MaNguoiDung)
);

CREATE TABLE LichCongTac (
    MaLichCongTac VARCHAR(50) CONSTRAINT PK_LichCongTac PRIMARY KEY,
    TieuDe NVARCHAR(255),
    NoiDung NVARCHAR(MAX),
    MaNguoiGiao VARCHAR(50),
	TaiLieu VARCHAR(255),
    ThoiGian DATETIME,
	DiaDiem NVARCHAR(255),
    CONSTRAINT FK_LichCongTac_NguoiDung FOREIGN KEY (MaNguoiGiao) REFERENCES NguoiDung(MaNguoiDung),
);

CREATE TABLE ChiTietLichCongTac (
    MaLichCongTac VARCHAR(50),
    MaNguoiDung VARCHAR(50),
	TrangThai BIT DEFAULT 0,
    CONSTRAINT PK_ChiTietLichCongTac PRIMARY KEY (MaLichCongTac, MaNguoiDung),
    CONSTRAINT FK_ChiTietLichCongTac_LichCongTac FOREIGN KEY (MaLichCongTac) REFERENCES LichCongTac(MaLichCongTac),
    CONSTRAINT FK_ChiTietLichCongTac_NguoiDung FOREIGN KEY (MaNguoiDung) REFERENCES NguoiDung(MaNguoiDung)
);

CREATE TABLE Thu (
    MaThu VARCHAR(50) CONSTRAINT PK_Thu PRIMARY KEY,
    NgayGui DATE,
    TieuDe NVARCHAR(255),
    NoiDung NVARCHAR(MAX),
    MaNguoiGui VARCHAR(50),
    TrangThai NVARCHAR(50),
	GioGui Time,
	NgayXoa DATE,
	GioXoa TIME,
    CONSTRAINT FK_Thu_NguoiDung FOREIGN KEY (MaNguoiGui) REFERENCES NguoiDung(MaNguoiDung)
);

CREATE TABLE ChiTietThu (
    MaThu VARCHAR(50),
    MaNguoiNhan VARCHAR(50),
    NgayXem DATE,
    TrangThaiXoa BIT,
	TrangThaiDoc BIT DEFAULT 0,
	NgayXoa DATE,
	GioXoa TIME,
    CONSTRAINT PK_ChiTietThu PRIMARY KEY (MaThu, MaNguoiNhan),
    CONSTRAINT FK_ChiTietThu_Thu FOREIGN KEY (MaThu) REFERENCES Thu(MaThu),
    CONSTRAINT FK_ChiTietThu_NguoiDung FOREIGN KEY (MaNguoiNhan) REFERENCES NguoiDung(MaNguoiDung)
);

CREATE TABLE TapTinDinhKem (
    MaTapTin INT IDENTITY PRIMARY KEY,
    MaThu VARCHAR(50),
    TenTapTin NVARCHAR(255),
    DuongDan NVARCHAR(500),
    CONSTRAINT FK_TapTin_Thu FOREIGN KEY (MaThu) REFERENCES Thu(MaThu)
);


CREATE TABLE CongViecNguoiDung
(
    MaCongViec VARCHAR(50) NOT NULL,
    MaNguoiDung VARCHAR(50) NOT NULL,
	NgayHetHan DATE,
    CONSTRAINT PK_CongViecNguoiDung PRIMARY KEY (MaCongViec, MaNguoiDung),
    CONSTRAINT FK_CongViecNguoiDung_CongViec FOREIGN KEY (MaCongViec) 
        REFERENCES CongViec(MaCongViec) ON DELETE CASCADE,
    CONSTRAINT FK_CongViecNguoiDung_NguoiDung FOREIGN KEY (MaNguoiDung) 
        REFERENCES NguoiDung(MaNguoiDung) ON DELETE NO ACTION
); 


CREATE TABLE ThongBaoHanhChinh (
    MaThongBao INT IDENTITY(1,1) PRIMARY KEY,
    TieuDe NVARCHAR(255) NOT NULL,
    NoiDung NVARCHAR(MAX), 
    TenFile NVARCHAR(255),
    DuongDan NVARCHAR(500), 
    NgayThongBao DATE,
	GioThongBao Time,
    TrangThaiDoc BIT,
    LoaiThongBao NVARCHAR(100),  
	MaNguoiGui VARCHAR(50),
	CONSTRAINT FK_ThongBaoHanhChinh_NguoiDung FOREIGN KEY (MaNguoiGui) REFERENCES NguoiDung (MaNguoiDung)
);

CREATE TABLE LichSuBackupRestore (
    Id INT IDENTITY PRIMARY KEY,
    FileName NVARCHAR(255),
    ThoiGian DATETIME,
    LoaiThaoTac NVARCHAR(20), -- 'Backup' hoặc 'Restore'
    IsAuto BIT,
    MaNguoiDung VARCHAR(50) NULL,
    CONSTRAINT FK_LS_ND FOREIGN KEY (MaNguoiDung) REFERENCES NguoiDung(MaNguoiDung)
);

----------------------------------------------------DATA--------------------------------------------------


go
-- DonViToChuc
INSERT INTO DonViToChuc (MaDonVi, TenDonVi) VALUES 
('DV001', N'Khoa Công nghệ thông tin'),
('DV002', N'Phòng Đào tạo'),
('DV003', N'Phòng Công tác sinh viên'),
('DV004', N'Tổ Công Đoàn'),
('DV005', N'Ban Kết Nối Doanh Nghiệp'),
('DV006', N'Ban Chủ Nhiệm');
go
-- BoMon
INSERT INTO BoMon (MaBoMon, TenBoMon) VALUES 
('BM001', N'Hệ thống thông tin'),
('BM002', N'Mạng máy tính'),
('BM003', N'Công nghệ phần mềm'),
('BM004', N'Khoa học dữ liệu');

go
-- VaiTro
INSERT INTO VaiTro (MaVaiTro, TenVaiTro) VALUES 
('VT001', N'Trưởng Khoa'),
('VT002', N'Giáo Vụ'),
('VT003', N'Trưởng Bộ Môn'),
('VT004', N'Giảng Viên Nhân Viên');

go
select * from NguoiDung;

-- Insert 50 users into NguoiDung table
INSERT INTO NguoiDung (MaNguoiDung, HoTen, SoDienThoai, Email, NgaySinh, CCCD, MaDonVi, MaBoMon, TrangThaiTaiKhoan, MatKhau, MaVaiTro, GioiTinh) VALUES 
-- 1 Trưởng Khoa
('ND0001', N'Nguyễn Văn Hùng', '0912345671', 'nguyenvanhung@gmail.com', '1975-03-10', '123456789001', 'DV001', 'BM001', 1, 'pmWkWSBCL51Bfkhn79xPuKBKHz//H6B+mY6G9/eieuM=', 'VT001', N'Nam'), --truongkhoa
-- 1 Giáo Vụ
('ND0002', N'Trần Thị Mai', '0987654321', 'tranthimai@gmail.com', '1980-07-15', '987654321002', 'DV002', 'BM002', 1, 'DzLRa+uCbrkvk313G9Nk+3u0Er5Glaimnz6802iMnP0=', 'VT002', N'Nữ'), --giaovu
-- 6 Trưởng Bộ Môn (1 per DonViToChuc)
('ND0003', N'Lê Quang Vinh', '0932143651', 'lequangvinh@gmail.com', '1978-05-20', '456789123003', 'DV001', 'BM001', 1, 'mZESmthYSjwE7PBDIP2BADFqcsb8rU/bGoG3fzWmi0c=', 'VT003', N'Nam'),  --truongbomon
('ND0004', N'Phạm Thị Lan', '0978123451', 'phamthilan@gmail.com', '1982-11-25', '789123456004', 'DV002', 'BM002', 1, 'mZESmthYSjwE7PBDIP2BADFqcsb8rU/bGoG3fzWmi0c=', 'VT003', N'Nữ'),  --truongbomon
('ND0005', N'Hoàng Văn Nam', '0901234561', 'hoangvannam@gmail.com', '1976-09-30', '321654987005', 'DV003', 'BM003', 1, 'mZESmthYSjwE7PBDIP2BADFqcsb8rU/bGoG3fzWmi0c=', 'VT003', N'Nam'),  --truongbomon
('ND0006', N'Vũ Thị Hương', '0945678901', 'vuthihuong@gmail.com', '1985-02-14', '654321789006', 'DV004', 'BM001', 1, 'mZESmthYSjwE7PBDIP2BADFqcsb8rU/bGoG3fzWmi0c=', 'VT003', N'Nữ'),  --truongbomon
('ND0007', N'Đỗ Minh Tuấn', '0923456781', 'dominhtuan@gmail.com', '1979-12-01', '987123654007', 'DV005', 'BM002', 1, 'mZESmthYSjwE7PBDIP2BADFqcsb8rU/bGoG3fzWmi0c=', 'VT003', N'Nam'),  --truongbomon
('ND0008', N'Ngô Thị Thanh', '0967890121', 'ngothithanh@gmail.com', '1983-06-18', '123789456008', 'DV006', 'BM003', 1, 'mZESmthYSjwE7PBDIP2BADFqcsb8rU/bGoG3fzWmi0c=', 'VT003', N'Nữ'),  --truongbomon
-- 42 Giảng viên/Nhân viên
('ND0009', N'Nguyễn Thị Hồng', '0913456782', 'nguyenthihong@gmail.com', '1988-04-12', '456123789009', 'DV001', 'BM001', 1, '6PHsuOtzPWtupuG/2/iFlnjDMm/LTkcpfazK1s4rrSU=', 'VT004', N'Nữ'),--giangvien
('ND0010', N'Trần Văn Dũng', '0982345672', 'tranvandung@gmail.com', '1990-08-25', '789456123010', 'DV001', 'BM001', 1, '6PHsuOtzPWtupuG/2/iFlnjDMm/LTkcpfazK1s4rrSU=', 'VT004', N'Nam'),--giangvien
('ND0011', N'Lê Thị Ngọc', '0934567892', 'lethingoc@gmail.com', '1987-03-17', '123987456011', 'DV001', 'BM002', 1, '6PHsuOtzPWtupuG/2/iFlnjDMm/LTkcpfazK1s4rrSU=', 'VT004', N'Nữ'),--giangvien
('ND0012', N'Phạm Văn Bình', '0971234562', 'phamvanbinh@gmail.com', '1985-10-10', '456789321012', 'DV001', 'BM002', 1, '6PHsuOtzPWtupuG/2/iFlnjDMm/LTkcpfazK1s4rrSU=', 'VT004', N'Nam'),--giangvien
('ND0013', N'Hoàng Thị Mai', '0902345673', 'hoangthimai@gmail.com', '1992-01-22', '789123654013', 'DV001', 'BM003', 1, '6PHsuOtzPWtupuG/2/iFlnjDMm/LTkcpfazK1s4rrSU=', 'VT004', N'Nữ'),--giangvien
('ND0014', N'Vũ Văn Long', '0946789013', 'vuvanlong@gmail.com', '1989-06-05', '321456987014', 'DV001', 'BM003', 1, '6PHsuOtzPWtupuG/2/iFlnjDMm/LTkcpfazK1s4rrSU=', 'VT004', N'Nam'),--giangvien
('ND0015', N'Đỗ Thị Thảo', '0925678903', 'dothithao@gmail.com', '1991-09-14', '654789123015', 'DV002', 'BM001', 1, '6PHsuOtzPWtupuG/2/iFlnjDMm/LTkcpfazK1s4rrSU=', 'VT004', N'Nữ'),--giangvien
('ND0016', N'Ngô Văn Hào', '0968901234', 'ngovanhao@gmail.com', '1986-12-20', '987321456016', 'DV002', 'BM001', 1, '6PHsuOtzPWtupuG/2/iFlnjDMm/LTkcpfazK1s4rrSU=', 'VT004', N'Nam'),--giangvien
('ND0017', N'Nguyễn Văn Tâm', '0914567894', 'nguyenvantam@gmail.com', '1984-07-03', '123654789017', 'DV002', 'BM002', 1, '6PHsuOtzPWtupuG/2/iFlnjDMm/LTkcpfazK1s4rrSU=', 'VT004', N'Nam'),--giangvien
('ND0018', N'Trần Thị Lệ', '0985678904', 'tranthile@gmail.com', '1993-02-28', '456987321018', 'DV002', 'BM002', 1, '6PHsuOtzPWtupuG/2/iFlnjDMm/LTkcpfazK1s4rrSU=', 'VT004', N'Nữ'),--giangvien
('ND0019', N'Lê Văn Khôi', '0936789014', 'levankhoi@gmail.com', '1983-11-11', '789321456019', 'DV002', 'BM003', 1, '6PHsuOtzPWtupuG/2/iFlnjDMm/LTkcpfazK1s4rrSU=', 'VT004', N'Nam'),--giangvien
('ND0020', N'Phạm Thị Hạnh', '0977890124', 'phamthihanh@gmail.com', '1990-05-16', '123456987020', 'DV002', 'BM003', 1, '6PHsuOtzPWtupuG/2/iFlnjDMm/LTkcpfazK1s4rrSU=', 'VT004', N'Nữ'),--giangvien
('ND0021', N'Hoàng Văn Đức', '0903456785', 'hoangvanduc@gmail.com', '1987-08-09', '456789123021', 'DV003', 'BM001', 1, '6PHsuOtzPWtupuG/2/iFlnjDMm/LTkcpfazK1s4rrSU=', 'VT004', N'Nam'),--giangvien
('ND0022', N'Vũ Thị Dung', '0948901235', 'vuthidung@gmail.com', '1989-04-23', '789123456022', 'DV003', 'BM001', 1, '6PHsuOtzPWtupuG/2/iFlnjDMm/LTkcpfazK1s4rrSU=', 'VT004', N'Nữ'),--giangvien
('ND0023', N'Đỗ Văn Quang', '0926789015', 'dovanquang@gmail.com', '1985-10-30', '321654789023', 'DV003', 'BM002', 1, '6PHsuOtzPWtupuG/2/iFlnjDMm/LTkcpfazK1s4rrSU=', 'VT004', N'Nam'),--giangvien
('ND0024', N'Ngô Thị Hoa', '0969012345', 'ngothihoa@gmail.com', '1991-03-07', '654987321024', 'DV003', 'BM002', 1, '6PHsuOtzPWtupuG/2/iFlnjDMm/LTkcpfazK1s4rrSU=', 'VT004', N'Nữ'),--giangvien
('ND0025', N'Nguyễn Văn Phúc', '0915678905', 'nguyenvanphuc@gmail.com', '1986-06-12', '987123456025', 'DV003', 'BM003', 1, '6PHsuOtzPWtupuG/2/iFlnjDMm/LTkcpfazK1s4rrSU=', 'VT004', N'Nam'),--giangvien
('ND0026', N'Trần Thị Thu', '0987890125', 'tranthithu@gmail.com', '1992-09-19', '123789654026', 'DV003', 'BM003', 1, '6PHsuOtzPWtupuG/2/iFlnjDMm/LTkcpfazK1s4rrSU=', 'VT004', N'Nữ'),--giangvien
('ND0027', N'Lê Văn Hưng', '0938901236', 'levanhung@gmail.com', '1984-02-14', '456321789027', 'DV004', 'BM003', 1, '6PHsuOtzPWtupuG/2/iFlnjDMm/LTkcpfazK1s4rrSU=', 'VT004', N'Nam'),--giangvien
('ND0028', N'Phạm Thị Yến', '0979012346', 'phamthiyen@gmail.com', '1990-07-21', '789456123028', 'DV004', 'BM004', 1, '6PHsuOtzPWtupuG/2/iFlnjDMm/LTkcpfazK1s4rrSU=', 'VT004', N'Nữ'),--giangvien
('ND0029', N'Hoàng Văn Thái', '0904567896', 'hoangvanthai@gmail.com', '1988-12-08', '123987456029', 'DV004', 'BM003', 1, '6PHsuOtzPWtupuG/2/iFlnjDMm/LTkcpfazK1s4rrSU=', 'VT004', N'Nam'),--giangvien
('ND0030', N'Vũ Thị Linh', '0940123456', 'vuthilinh@gmail.com', '1987-05-15', '456789321030', 'DV004', 'BM004', 1, '6PHsuOtzPWtupuG/2/iFlnjDMm/LTkcpfazK1s4rrSU=', 'VT004', N'Nữ'),--giangvien
('ND0031', N'Đỗ Văn Sơn', '0927890126', 'dovanson@gmail.com', '1985-10-02', '789123654031', 'DV004', 'BM004', 1, '6PHsuOtzPWtupuG/2/iFlnjDMm/LTkcpfazK1s4rrSU=', 'VT004', N'Nam'),--giangvien
('ND0032', N'Ngô Thị Hằng', '0961234567', 'ngothihang@gmail.com', '1991-01-27', '321456987032', 'DV004', 'BM002', 1, '6PHsuOtzPWtupuG/2/iFlnjDMm/LTkcpfazK1s4rrSU=', 'VT004', N'Nữ'),--giangvien
('ND0033', N'Nguyễn Văn An', '0916789017', 'nguyenvanan@gmail.com', '1986-04-04', '654789123033', 'DV005', 'BM001', 1, '6PHsuOtzPWtupuG/2/iFlnjDMm/LTkcpfazK1s4rrSU=', 'VT004', N'Nam'),--giangvien
('ND0034', N'Trần Thị Oanh', '0989012347', 'tranthioanh@gmail.com', '1992-08-11', '987321456034', 'DV005', 'BM002', 1, '6PHsuOtzPWtupuG/2/iFlnjDMm/LTkcpfazK1s4rrSU=', 'VT004', N'Nữ'),--giangvien
('ND0035', N'Lê Văn Tài', '0930123457', 'levantai@gmail.com', '1984-03-18', '123654789035', 'DV005', 'BM001', 1, '6PHsuOtzPWtupuG/2/iFlnjDMm/LTkcpfazK1s4rrSU=', 'VT004', N'Nam'),--giangvien
('ND0036', N'Phạm Thị Phượng', '0971234567', 'phamthiphuong@gmail.com', '1990-06-25', '456987321036', 'DV005', 'BM004', 1, '6PHsuOtzPWtupuG/2/iFlnjDMm/LTkcpfazK1s4rrSU=', 'VT004', N'Nữ'),--giangvien
('ND0037', N'Hoàng Văn Cường', '0905678907', 'hoangvancuong@gmail.com', '1988-09-01', '789321456037', 'DV005', 'BM001', 1, '6PHsuOtzPWtupuG/2/iFlnjDMm/LTkcpfazK1s4rrSU=', 'VT004', N'Nam'),--giangvien
('ND0038', N'Vũ Thị Nhung', '0942345678', 'vuthinhung@gmail.com', '1987-12-06', '123456789038', 'DV005', 'BM002', 1, '6PHsuOtzPWtupuG/2/iFlnjDMm/LTkcpfazK1s4rrSU=', 'VT004', N'Nữ'),--giangvien
('ND0039', N'Đỗ Văn Hùng', '0927890128', 'dovanhung@gmail.com', '1985-05-13', '456789123039', 'DV005', 'BM004', 1, '6PHsuOtzPWtupuG/2/iFlnjDMm/LTkcpfazK1s4rrSU=', 'VT004', N'Nam'),--giangvien
('ND0040', N'Ngô Thị Minh', '0963456789', 'ngothiminh@gmail.com', '1991-10-20', '789123456040', 'DV005', 'BM001', 1, '6PHsuOtzPWtupuG/2/iFlnjDMm/LTkcpfazK1s4rrSU=', 'VT004', N'Nữ'),--giangvien
('ND0041', N'Nguyễn Văn Hòa', '0916789018', 'nguyenvanhoa@gmail.com', '1986-03-27', '321654789041', 'DV006', 'BM003', 1, '6PHsuOtzPWtupuG/2/iFlnjDMm/LTkcpfazK1s4rrSU=', 'VT004', N'Nam'),--giangvien
('ND0042', N'Trần Thị Kim', '0989012348', 'tranthikim@gmail.com', '1992-07-04', '654987321042', 'DV006', 'BM004', 1, '6PHsuOtzPWtupuG/2/iFlnjDMm/LTkcpfazK1s4rrSU=', 'VT004', N'Nữ'),--giangvien
('ND0043', N'Lê Văn Thắng', '0930123458', 'levanthang@gmail.com', '1984-11-11', '987123456043', 'DV006', 'BM004', 1, '6PHsuOtzPWtupuG/2/iFlnjDMm/LTkcpfazK1s4rrSU=', 'VT004', N'Nam'),--giangvien
('ND0044', N'Phạm Thị Ngọc', '0972345678', 'phamthingoc@gmail.com', '1990-02-16', '123789654044', 'DV006', 'BM002', 1, '6PHsuOtzPWtupuG/2/iFlnjDMm/LTkcpfazK1s4rrSU=', 'VT004', N'Nữ'),--giangvien
('ND0045', N'Hoàng Văn Lâm', '0906789019', 'hoangvanlam@gmail.com', '1988-06-23', '456321789045', 'DV006', 'BM003', 1, '6PHsuOtzPWtupuG/2/iFlnjDMm/LTkcpfazK1s4rrSU=', 'VT004', N'Nam'),--giangvien
('ND0046', N'Vũ Thị Huyền', '0943456789', 'vuthihuyen@gmail.com', '1987-09-30', '789456123046', 'DV006', 'BM004', 1, '6PHsuOtzPWtupuG/2/iFlnjDMm/LTkcpfazK1s4rrSU=', 'VT004', N'Nữ'),--giangvien
('ND0047', N'Đỗ Văn Kiên', '0928901239', 'dovankien@gmail.com', '1985-01-07', '123987456047', 'DV001', 'BM001', 1, '6PHsuOtzPWtupuG/2/iFlnjDMm/LTkcpfazK1s4rrSU=', 'VT004', N'Nam'),--giangvien
('ND0048', N'Ngô Thị Bích', '0964567890', 'ngothibich@gmail.com', '1991-04-14', '456789321048', 'DV001', 'BM002', 1, '6PHsuOtzPWtupuG/2/iFlnjDMm/LTkcpfazK1s4rrSU=', 'VT004', N'Nữ'),--giangvien
('ND0049', N'Nguyễn Văn Đạt', '0917890123', 'nguyenvandat@gmail.com', '1986-08-21', '789123654049', 'DV001', 'BM003', 1, '6PHsuOtzPWtupuG/2/iFlnjDMm/LTkcpfazK1s4rrSU=', 'VT004', N'Nam'),--giangvien
('ND0050', N'Trần Thị Lan', '0981234567', 'tranthilan@gmail.com', '1992-11-28', '321456987050', 'DV001', 'BM001', 1, '6PHsuOtzPWtupuG/2/iFlnjDMm/LTkcpfazK1s4rrSU=', 'VT004', N'Nữ');--giangvien


go
select * from HoSo;
--Ho So
INSERT INTO HoSo (MaTaiLieu, TieuDe, MoTa, TaiFile, NgayPheDuyet, NguoiTao)
VALUES 
('TL001', N'Hồ sơ tuyển dụng giảng viên', N'Hồ sơ ứng tuyển vị trí giảng viên bộ môn Hệ thống thông tin', 'tuyendung_gv.pdf', '2025-04-01', 'ND0001'),
('TL002', N'Báo cáo hoạt động khoa', N'Báo cáo tổng kết hoạt động khoa CNTT năm 2024', 'baocao_2024.pdf', '2025-03-15', 'ND0002'),
('TL003', N'Kế hoạch đào tạo', N'Kế hoạch đào tạo chuyên sâu công nghệ phần mềm', 'kehoach_daotao.pdf', '2025-04-10', 'ND0003'),
('TL004', N'Hồ sơ hội thảo', N'Tài liệu hội thảo AI và Machine Learning', 'hoithao_ai.pdf', '2025-04-15', 'ND0004');
go
-- Chi Tiết Hồ Sơ
INSERT INTO ChiTietHoSo (MaNguoiDung, MaTaiLieu, TrangThai)
VALUES 
('ND0001', 'TL001', 1),
('ND0002', 'TL002', 1),
('ND0003', 'TL003', 0),
('ND0004', 'TL004', 1),
('ND0005', 'TL001', 0),
('ND0006', 'TL002', 1);

go
-- Công Việc
INSERT INTO CongViec (MaCongViec, TieuDe, MoTa, NgayGiao, NguoiGiao)
VALUES 
('CV001', N'Soạn giáo án', N'Chuẩn bị bài giảng tuần 1', '2023-10-01', 'ND0001'),
('CV002', N'Tổ chức sự kiện', N'Chuẩn bị hội thảo AI', '2023-10-15', 'ND0003'),
('CV003', N'Hỗ trợ sinh viên', N'Giải đáp thắc mắc học phần', '2023-10-20', 'ND0001');

go
-- Chi Tiết Công Việc
INSERT INTO ChiTietCongViec (MaChiTietCongViec, TrangThai, TienDo, MaCongViec)
VALUES 
('CT001', 1, N'Hoàn thành', 'CV001'),
('CT002', 0, N'Đang tiến hành', 'CV002'),
('CT003', 1, N'Hoàn thành', 'CV003');

go
--Loại Thông Báo
INSERT INTO LoaiThongBao (MaLoaiThongBao, TenLoaiThongBao)
VALUES 
('LTB001', N'Thông báo học tập'),
('LTB002', N'Thông báo hoạt động'),
('LTB003', N'Thông báo khẩn');

go
--Thông Báo
INSERT INTO ThongBao (MaThongBao, MaLoaiThongBao, TieuDe, TaiLieu, NoiDung, NgayGui, NguoiGui)
VALUES 
('TB001', 'LTB001', N'Lịch thi cuối kỳ', 'thi.pdf', N'Xem chi tiết lịch thi cuối kỳ', '2023-11-01', 'ND0001'),
('TB002', 'LTB002', N'Mời tham gia hội thảo AI', 'hoithao.pdf', N'Thông tin hội thảo AI', '2023-11-05', 'ND0003'),
('TB003', 'LTB003', N'Cảnh báo thời tiết', 'baotap.pdf', N'Dự báo mưa lớn', '2023-11-07', 'ND0002'),
('TB004', 'LTB001', N'Thông báo nghỉ lễ 30/4', NULL, N'Thông báo lịch nghỉ lễ 30/4 và 1/5', '2025-04-20', 'ND0001'),
('TB005', 'LTB002', N'Hội thảo Công nghệ Blockchain', 'blockchain.pdf', N'Thông tin chi tiết về hội thảo Blockchain', '2025-04-25', 'ND0009'),
('TB006', 'LTB003', N'Thông báo khẩn: Hệ thống bảo trì', NULL, N'Hệ thống CNTT sẽ bảo trì từ 22h ngày 26/4', '2025-04-24', 'ND0002'),
('TB007', 'LTB001', N'Lịch học bù tuần 15', 'lichhobu.pdf', N'Chi tiết lịch học bù các lớp tuần 15', '2025-04-22', 'ND0003'),
('TB008', 'LTB002', N'Sự kiện kết nối doanh nghiệp', 'sukien_dn.pdf', N'Mời tham gia sự kiện kết nối doanh nghiệp CNTT', '2025-04-28', 'ND0022');

go
-- Chi Tiết Thông Báo
INSERT INTO ChiTietThongBao (MaThongBao, MaNguoiDung, ThoiGianXem, TrangThaiXem)
VALUES 
-- Thông báo cũ
('TB001', 'ND0004', '2023-11-03', 1), -- ND004 đã xem TB001
('TB001', 'ND0005', NULL, 0),         -- ND005 chưa xem TB001
('TB002', 'ND0006', '2023-11-07', 1), -- ND006 đã xem TB002
('TB003', 'ND0007', NULL, 0),         -- ND007 chưa xem TB003
-- Thông báo mới
('TB004', 'ND0001', '2025-04-20', 1), -- ND001 đã xem TB004
('TB004', 'ND0010', NULL, 0),         -- ND010 chưa xem TB004
('TB004', 'ND0015', '2025-04-21', 1), -- ND015 đã xem TB004
('TB005', 'ND0009', '2025-04-25', 1), -- ND009 đã xem TB005
('TB005', 'ND0020', NULL, 0),         -- ND020 chưa xem TB005
('TB006', 'ND0002', '2025-04-24', 1), -- ND002 đã xem TB006
('TB006', 'ND0025', NULL, 0),         -- ND025 chưa xem TB006
('TB007', 'ND0003', '2025-04-22', 1), -- ND003 đã xem TB007
('TB007', 'ND0030', NULL, 0),         -- ND030 chưa xem TB007
('TB008', 'ND0022', '2025-04-28', 1), -- ND022 đã xem TB008
('TB008', 'ND0035', NULL, 0);         -- ND035 chưa xem TB008


go
-- Lịch Công Tác
INSERT INTO LichCongTac (MaLichCongTac, TieuDe, NoiDung, MaNguoiGiao, ThoiGian)
VALUES 
('LCT001',  N'Giảng dạy tuần 1', N'Chi tiết giảng dạy tuần 1', 'ND0001', '2023-11-10'),
('LCT002',  N'Họp ban chủ nhiệm', N'Họp định kỳ hàng tháng', 'ND0003', '2023-11-12'),
('LCT003',  N'Đi công tác Hà Nội', N'Tham dự hội thảo công nghệ', 'ND0002', '2023-11-15');

go
-- Chi Tiết Lịch Công Tác
INSERT INTO ChiTietLichCongTac (MaLichCongTac, MaNguoiDung, TrangThai)
VALUES 
('LCT001', 'ND0001', 1),
('LCT002', 'ND0003', 1),
('LCT003', 'ND0002', 0);


INSERT INTO Thu (MaThu, NgayGui, TieuDe, NoiDung, MaNguoiGui, TrangThai)
VALUES
('T001', '2025-04-26', N'Mời Họp', N'Kính mời anh/chị tham dự buổi họp...', 'ND0001',  N'Đã gửi'),
('T002', '2025-04-26', N'Thông Báo Nghỉ Lễ', N'Thông báo nghỉ lễ 30/4 và 1/5...', 'ND0002', N'Đã gửi');

INSERT INTO ChiTietThu (MaThu, MaNguoiNhan, NgayXem, TrangThaiXoa)
VALUES
('T001', 'ND0003', NULL, 0),
('T001', 'ND0004', '2025-04-27', 0),
('T002', 'ND0003', NULL, 0);

------------------------------------------------------------------------------------------------------------------------
UPDATE CongViec
SET MaBoMon = CASE MaCongViec
    WHEN 'CV001' THEN 'BM001' -- Gán BM001 (Hệ thống thông tin) cho CV001
    WHEN 'CV002' THEN 'BM002' -- Gán BM002 (Mạng máy tính) cho CV002
    WHEN 'CV003' THEN 'BM003' -- Gán BM003 (Công nghệ phần mềm) cho CV003
END
WHERE MaCongViec IN ('CV001', 'CV002', 'CV003') AND MaBoMon IS NULL;
GO

-- Kiểm tra dữ liệu sau khi cập nhật
SELECT MaCongViec, TieuDe, MoTa, NgayGiao, NguoiGiao, MaBoMon
FROM CongViec
WHERE MaCongViec IN ('CV001', 'CV002', 'CV003', 'CV60CBDFEB');

SELECT * 
FROM ChiTietCongViec 
WHERE MaChiTietCongViec IS NULL 
   OR TrangThai IS NULL 
   OR PhanTramHoanThanh IS NULL 
   OR MaCongViec IS NULL;

UPDATE ChiTietCongViec
SET PhanTramHoanThanh = CASE MaChiTietCongViec
    WHEN 'CT001' THEN 100 -- Hoàn thành
    WHEN 'CT002' THEN 50  -- Đang tiến hành
    WHEN 'CT003' THEN 100 -- Hoàn thành
END
WHERE MaChiTietCongViec IN ('CT001', 'CT002', 'CT003') AND PhanTramHoanThanh IS NULL;
GO

-- Kiểm tra dữ liệu sau khi cập nhật
SELECT MaChiTietCongViec, TrangThai, TienDo, PhanTramHoanThanh, DuongDanFile, GiaiDoan, MaCongViec
FROM ChiTietCongViec
WHERE MaChiTietCongViec IN ('CT001', 'CT002', 'CT003');

UPDATE [QL_HoatDong_KhoaCNTT1].[dbo].[ChiTietCongViec]
SET 
    DuongDanFile = COALESCE(DuongDanFile, ''), -- Nếu NULL, đặt thành chuỗi rỗng
    GiaiDoan = COALESCE(GiaiDoan, '1')        -- Nếu NULL, đặt thành '1'
WHERE 
    DuongDanFile IS NULL OR GiaiDoan IS NULL;

-------------------------------------------------------------------------------------------------------------------------------------------
-- 1. Insert into HoSo
INSERT INTO HoSo (MaTaiLieu, TieuDe, MoTa, TaiFile, NgayPheDuyet, NguoiTao)
VALUES 
('TL005', N'Hồ sơ tổ chức workshop Python', N'Tài liệu chuẩn bị cho workshop lập trình Python', 'workshop_python.pdf', '2025-05-01', 'ND0005'),
('TL006', N'Báo cáo nghiên cứu khoa học', N'Báo cáo nghiên cứu về AI trong y tế', 'nghiencuu_ai.pdf', '2025-05-10', 'ND0009'),
('TL007', N'Hồ sơ cuộc thi lập trình', N'Thông tin chi tiết cuộc thi lập trình sinh viên', 'cuocthi_laptrinh.pdf', '2025-05-15', 'ND0010');
GO

-- 2. Insert into ChiTietHoSo
INSERT INTO ChiTietHoSo (MaNguoiDung, MaTaiLieu, TrangThai)
VALUES 
('ND0005', 'TL005', 1),
('ND0009', 'TL006', 0),
('ND0010', 'TL007', 1),
('ND0001', 'TL005', 1),
('ND0002', 'TL006', 0);
GO

-- 3. Insert into DeXuatCongViec
INSERT INTO DeXuatCongViec (MaDeXuatCongViec, TieuDe, NoiDung, NgayGui, Cap, NguoiGui, GioGui)
VALUES 
('DXCV001', N'Đề xuất mua phần mềm học tập', N'Mua phần mềm hỗ trợ học lập trình cho sinh viên', '2025-05-01', N'Khoa', 'ND0011', '09:00:00'),
('DXCV002', N'Đề xuất tổ chức seminar', N'Tổ chức seminar về an ninh mạng', '2025-05-05', N'Bộ môn', 'ND0012', '10:30:00'),
('DXCV003', N'Đề xuất nâng cấp phòng máy', N'Nâng cấp cấu hình máy tính phòng thực hành', '2025-05-10', N'Phòng', 'ND0013', '14:00:00');
GO

-- 4. Insert into ChiTietDeXuatCongViec
INSERT INTO ChiTietDeXuatCongViec (MaChiTiet, MaDeXuatCongViec, NgayDuyet, TrangThaiDuyet, GioDuyet, LyDo)
VALUES 
('CTDX001', 'DXCV001', '2025-05-03', 1, '15:00:00', N'Đề xuất được chấp thuận'),
('CTDX002', 'DXCV002', NULL, 0, NULL, N'Đang chờ duyệt'),
('CTDX003', 'DXCV003', '2025-05-12', 2, '16:00:00', N'Đề xuất bị từ chối do ngân sách hạn chế');
GO

-- 5. Insert into NhomThucHien
INSERT INTO NhomThucHien (MaNhom, TruongNhom, MaDeXuatCongViec)
VALUES 
('NH001', 'ND0011', 'DXCV001'),
('NH002', 'ND0012', 'DXCV002');
GO

-- 6. Insert into ChiTietNhomThucHien
INSERT INTO ChiTietNhomThucHien (MaChiTietNhom, MaNhom, ThanhVienNhom)
VALUES 
('CTNH001', 'NH001', 'ND0014'),
('CTNH002', 'NH001', 'ND0015'),
('CTNH003', 'NH002', 'ND0016'),
('CTNH004', 'NH002', 'ND0017');
GO

-- 7. Insert into DeXuatHoSo
INSERT INTO DeXuatHoSo (MaDeXuatHoSo, TieuDe, NoiDung, NgayGui, Cap, NguoiGui, GioGui)
VALUES 
('DXHS001', N'Đề xuất lưu trữ hồ sơ', N'Lưu trữ hồ sơ giảng viên lâu dài', '2025-05-02', N'Khoa', 'ND0018', '08:00:00'),
('DXHS002', N'Đề xuất số hóa tài liệu', N'Số hóa tài liệu giảng dạy', '2025-05-06', N'Bộ môn', 'ND0019', '11:00:00');
GO

-- 8. Insert into ChiTietDeXuatHoSo
INSERT INTO ChiTietDeXuatHoSo (MaChiTiet, MaDeXuatHoSo, NgayDuyet, TrangThaiDuyet, GioDuyet, LyDo)
VALUES 
('CTDXHS001', 'DXHS001', '2025-05-04', 1, '14:00:00', N'Đề xuất được duyệt'),
('CTDXHS002', 'DXHS002', NULL, 0, NULL, N'Đang chờ xử lý');
GO

-- 9. Insert into HoSoDinhKem
INSERT INTO HoSoDinhKem (MaDeXuatHoSo, TenTapTin, DuongDan)
VALUES 
('DXHS001', N'danhsach_giangvien.pdf', '/files/danhsach_giangvien.pdf'),
('DXHS002', N'tailieu_giangday.pdf', '/files/tailieu_giangday.pdf');
GO

-- 10. Insert into CongViec
INSERT INTO CongViec (MaCongViec, TieuDe, MoTa, NgayGiao, NguoiGiao, MaBoMon)
VALUES 
('CV004', N'Xây dựng đề thi', N'Soạn đề thi giữa kỳ môn Cơ sở dữ liệu', '2025-05-01', 'ND0003', 'BM001'),
('CV005', N'Tổ chức hội thảo Blockchain', N'Chuẩn bị nội dung và hậu cần cho hội thảo', '2025-05-05', 'ND0009', 'BM002'),
('CV006', N'Hỗ trợ kỹ thuật phòng máy', N'Kiểm tra và sửa lỗi hệ thống phòng máy', '2025-05-10', 'ND0010', 'BM003');
GO

-- 11. Insert into ChiTietCongViec
INSERT INTO ChiTietCongViec (MaChiTietCongViec, TrangThai, TienDo, PhanTramHoanThanh, DuongDanFile, GiaiDoan, MaCongViec)
VALUES 
('CT004', 1, N'Hoàn thành soạn đề', 100, '/files/de_thi_csdl.pdf', '1', 'CV004'),
('CT005', 0, N'Đang chuẩn bị nội dung', 30, '', '1', 'CV005'),
('CT006', 1, N'Hoàn thành kiểm tra', 100, '/files/bao_cao_ky_thuat.pdf', '1', 'CV006');
GO

-- 12. Insert into CongViecNguoiDung
INSERT INTO CongViecNguoiDung (MaCongViec, MaNguoiDung, NgayHetHan)
VALUES 
('CV004', 'ND0011', '2025-05-07'),
('CV005', 'ND0012', '2025-05-12'),
('CV006', 'ND0013', '2025-05-15'),
('CV004', 'ND0014', '2025-05-07');
GO

-- 13. Insert into ThongBao
INSERT INTO ThongBao (MaThongBao, MaLoaiThongBao, TieuDe, TaiLieu, NoiDung, NgayGui, NguoiGui)
VALUES 
('TB009', 'LTB001', N'Lịch học bù tuần 16', 'lichhobu_t16.pdf', N'Chi tiết lịch học bù các lớp tuần 16', '2025-05-01', 'ND0003'),
('TB010', 'LTB002', N'Thư mời hội thảo Blockchain', 'blockchain_invite.pdf', N'Mời tham gia hội thảo Blockchain', '2025-05-05', 'ND0009'),
('TB011', 'LTB003', N'Cảnh báo bảo mật', NULL, N'Cập nhật mật khẩu hệ thống trước ngày 10/5', '2025-05-07', 'ND0002');
GO

-- 14. Insert into ChiTietThongBao
INSERT INTO ChiTietThongBao (MaThongBao, MaNguoiDung, ThoiGianXem, TrangThaiXem)
VALUES 
('TB009', 'ND0011', '2025-05-02', 1),
('TB009', 'ND0012', NULL, 0),
('TB010', 'ND0013', '2025-05-06', 1),
('TB010', 'ND0014', NULL, 0),
('TB011', 'ND0015', '2025-05-08', 1),
('TB011', 'ND0016', NULL, 0);
GO

-- 15. Insert into LichCongTac
INSERT INTO LichCongTac (MaLichCongTac, TieuDe, NoiDung, MaNguoiGiao, TaiLieu, ThoiGian, DiaDiem)
VALUES 
('LCT004', N'Họp bộ môn Hệ thống thông tin', N'Thảo luận kế hoạch giảng dạy', 'ND0003', 'kehoach_giangday.pdf', '2025-05-10 09:00:00', N'Phòng họp A1'),
('LCT005', N'Thăm doanh nghiệp', N'Gặp gỡ đối tác doanh nghiệp về hợp tác đào tạo', 'ND0009', 'doanhnghiep.pdf', '2025-05-15 14:00:00', N'Công ty ABC');
GO

-- 16. Insert into ChiTietLichCongTac
INSERT INTO ChiTietLichCongTac (MaLichCongTac, MaNguoiDung, TrangThai)
VALUES 
('LCT004', 'ND0011', 1),
('LCT004', 'ND0012', 0),
('LCT005', 'ND0013', 1),
('LCT005', 'ND0014', 0);
GO

-- 17. Insert into Thu
INSERT INTO Thu (MaThu, NgayGui, TieuDe, NoiDung, MaNguoiGui, TrangThai, GioGui)
VALUES 
('T003', '2025-05-01', N'Thư mời họp bộ môn', N'Mời tham gia họp bộ môn ngày 10/5', 'ND0003', N'Đã gửi', '08:30:00'),
('T004', '2025-05-05', N'Thông báo kế hoạch', N'Cập nhật kế hoạch đào tạo mới', 'ND0009', N'Đã gửi', '09:00:00');
GO

-- 18. Insert into ChiTietThu
INSERT INTO ChiTietThu (MaThu, MaNguoiNhan, NgayXem, TrangThaiXoa, TrangThaiDoc)
VALUES 
('T003', 'ND0011', '2025-05-02', 0, 1),
('T003', 'ND0012', NULL, 0, 0),
('T004', 'ND0013', '2025-05-06', 0, 1),
('T004', 'ND0014', NULL, 0, 0);
GO

-- 19. Insert into TapTinDinhKem
INSERT INTO TapTinDinhKem (MaThu, TenTapTin, DuongDan)
VALUES 
('T003', N'lich_hop_bomon.pdf', '/files/lich_hop_bomon.pdf'),
('T004', N'kehoach_daotao.pdf', '/files/kehoach_daotao.pdf');
GO

-- 20. Insert into ThongBaoHanhChinh
INSERT INTO ThongBaoHanhChinh (TieuDe, NoiDung, TenFile, DuongDan, NgayThongBao, GioThongBao, TrangThaiDoc, LoaiThongBao, MaNguoiGui)
VALUES 
(N'Thông báo họp khoa', N'Họp toàn khoa để thảo luận kế hoạch năm học mới', 'hop_khoa.pdf', '/files/hop_khoa.pdf', '2025-05-01', '10:00:00', 0, N'hop', 'ND0001'),
(N'Thông báo tuyển dụng', N'Tuyển dụng trợ giảng cho bộ môn Khoa học dữ liệu', 'tuyendung.pdf', '/files/tuyendung.pdf', '2025-05-05', '11:00:00', 0, N'tuyen_dung', 'ND0002'),
(N'Thông báo bảo trì hệ thống', N'Hệ thống sẽ bảo trì từ 23h ngày 10/5', NULL, NULL, '2025-05-07', '12:00:00', 0, N'bao_tri', 'ND0003');
GO

-- Tạo 1 triệu dòng dữ liệu cho bảng NguoiDung
WITH Numbers AS (
    SELECT TOP (1000000) ROW_NUMBER() OVER (ORDER BY (SELECT NULL)) AS n
    FROM sys.all_objects a CROSS JOIN sys.all_objects b
)
INSERT INTO NguoiDung (
    MaNguoiDung, HoTen, SoDienThoai, Email, NgaySinh, CCCD,
    MaDonVi, MaBoMon, TrangThaiTaiKhoan, MatKhau, MaVaiTro, GioiTinh
)
SELECT
    'ND' + RIGHT('000000' + CAST(n AS VARCHAR(10)), 6) AS MaNguoiDung,
    N'Người Dùng ' + CAST(n AS NVARCHAR(10)) AS HoTen,
    '09' + RIGHT('000000000' + CAST(n AS VARCHAR(9)), 9) AS SoDienThoai,
    'user' + CAST(n AS VARCHAR(10)) + '@mail.com' AS Email,
    DATEADD(DAY, -n % 15000, GETDATE()) AS NgaySinh,
    'CCCD' + RIGHT('000000000' + CAST(n AS VARCHAR(9)), 9) AS CCCD,
    CASE WHEN n % 2 = 0 THEN 'DV001' ELSE 'DV002' END AS MaDonVi,
    CASE WHEN n % 3 = 0 THEN 'BM001'
         WHEN n % 3 = 1 THEN 'BM002'
         ELSE 'BM003' END AS MaBoMon,
    CASE WHEN n % 2 = 0 THEN 1 ELSE 0 END AS TrangThaiTaiKhoan,
    'pmWkWSBCL51Bfkhn79xPuKBKHz//H6B+mY6G9/eieuM=' AS MatKhau,
    CASE WHEN n % 2 = 0 THEN 'VT001' ELSE 'VT002' END AS MaVaiTro,
    CASE WHEN n % 2 = 0 THEN N'Nam' ELSE N'Nữ' END AS GioiTinh
FROM Numbers;
