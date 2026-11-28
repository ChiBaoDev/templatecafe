import React from 'react';
import { useCms } from '../context/CmsContext';
import { ScallopedWave } from '../components/common/ScallopedWave';
import { ScallopedButton } from '../components/common/ScallopedButton';

const PRIVACY_SECTIONS = [
  ['1. Thông tin tụi mình thu thập', 'Khi bạn đăng ký nhận bản tin Hội Cà Phê hoặc gửi yêu cầu đặt hộp nhóm, quán chỉ lưu họ tên, email, ngày nhận và ghi chú thức uống của bạn.'],
  ['2. Mục đích sử dụng thông tin', 'Thông tin chỉ dùng để xác nhận đơn đặt hộp cà phê, phản hồi thắc mắc và gửi thông báo mẻ rang mới khi bạn đồng ý nhận tin.'],
  ['3. Lưu trữ CMS nội bộ', 'Hình ảnh, icon và nội dung bạn chỉnh sửa trong trang CMS Studio được lưu trực tiếp trong thư mục dự án trên máy và không gửi ra bên ngoài.'],
  ['4. Cookie & Đo lường', 'Website mẫu chạy cục bộ không gắn cookie quảng cáo theo dõi. Bộ nhớ trình duyệt chỉ được dùng dự phòng khi không kết nối API nội bộ.'],
  ['5. Liên kết bên thứ ba', 'Các đường dẫn ngoài như Google Maps chỉ đường hay Instagram tuân theo chính sách bảo mật riêng của nền tảng đó.'],
  ['6. Thời gian lưu giữ', 'Thông tin yêu cầu đặt tiệc chỉ được lưu trong thời gian cần thiết để chuẩn bị và hoàn tất đơn hàng của bạn.'],
  ['7. Quyền của bạn', 'Bạn có thể yêu cầu xem, cập nhật hoặc xóa thông tin liên hệ bất cứ lúc nào bằng cách gửi email cho quán.'],
  ['8. Cập nhật chính sách', 'Tụi mình có thể điều chỉnh thông báo này khi thực đơn và dịch vụ rang xay mở rộng thêm.'],
];

const TERMS_SECTIONS = [
  ['1. Giờ mở cửa & Phục vụ', 'Mọi thức uống theo mùa, cold brew và bánh nướng đều được chuẩn bị tươi mới mỗi ngày với số lượng giới hạn.'],
  ['2. Đặt trước hộp cà phê nhóm', 'Các hộp cà phê 6 ly hoặc 12 ly cần đặt trước tối thiểu 48 giờ để quán kịp rang hạt và ủ lạnh chuẩn vị.'],
  ['3. Lưu ý dị ứng & Thành phần', 'Quán luôn có sữa yến mạch, hạnh nhân và đậu nành, tuy nhiên khu vực pha chế vẫn sử dụng chung thiết bị với sữa bò, các loại hạt và bột mì.'],
  ['4. Giá cả & Khuyến mãi', 'Giá niêm yết theo mức tại quầy và có thể điều chỉnh nhẹ tùy theo mùa vụ thu hoạch hạt đơn nguồn.'],
  ['5. Thay đổi hoặc hủy đơn', 'Vui lòng báo thay đổi hoặc hủy đơn đặt hộp trước thời gian hẹn nhận ít nhất 24 giờ để tụi mình hỗ trợ chu đáo nhất.'],
  ['6. Ưu đãi Hội Cà Phê', 'Quyền lợi thành viên Hội Cà Phê áp dụng trực tiếp tại quầy Sunday Brew trên Phố Chợ và không cộng gộp trừ khi có thông báo riêng.'],
  ['7. Hình ảnh & Tài sản thương hiệu', 'Mọi hình ảnh, icon, sticker và nội dung bạn tải lên qua CMS Studio đều thuộc quyền sở hữu thương hiệu của bạn.'],
  ['8. Sử dụng biểu mẫu hợp lệ', 'Vui lòng điền thông tin chính xác khi gửi yêu cầu đặt bàn nhóm hoặc hỏi đáp thực đơn.'],
  ['9. Giới hạn trách nhiệm', 'Trong phạm vi pháp luật cho phép, Sunday Brew không chịu trách nhiệm đối với các gián đoạn kỹ thuật ngoài ý muốn.'],
  ['10. Liên hệ hỗ trợ', 'Mọi câu hỏi về đơn hàng hoặc điều khoản sử dụng, hãy nhắn tin hoặc email trực tiếp cho đội ngũ barista tại quán.'],
];

interface LegalPageProps {
  mode: 'privacy' | 'terms';
}

export const LegalPage: React.FC<LegalPageProps> = ({ mode }) => {
  const { cms } = useCms();
  const isPrivacy = mode === 'privacy';
  const title = isPrivacy ? 'Chính sách bảo mật' : 'Điều khoản sử dụng';
  const sections = isPrivacy ? PRIVACY_SECTIONS : TERMS_SECTIONS;

  return (
    <>
      <section
        className="textured-blue-bg section-blue"
        style={{
          position: 'relative',
          paddingTop: '148px',
          paddingBottom: '96px',
          paddingInline: 'var(--section-pad-x)',
          textAlign: 'center',
          ['--hero-texture-url' as string]: `url("${cms.assets.heroTexture}")`,
        }}
      >
        <div className="section-inner">
          <h1 className="text-h1" style={{ color: 'var(--token-warm-cream)' }}>
            {title}
          </h1>
          <p className="text-small" style={{ marginTop: '16px', opacity: 0.85 }}>
            Cập nhật lần cuối: 27/11/2026
          </p>
        </div>
        <ScallopedWave position="bottom" fillColor="var(--token-royal-blue)" />
      </section>

      <section className="section-band section-cream surface-cream">
        <article className="section-inner" style={{ maxWidth: '760px', display: 'flex', flexDirection: 'column', gap: '28px' }}>
          {sections.map(([heading, copy]) => (
            <div key={heading}>
              <h2 className="text-h3" style={{ color: 'var(--token-royal-blue)', marginBottom: '8px' }}>
                {heading}
              </h2>
              <p className="text-body" style={{ color: 'var(--token-deep-navy)' }}>
                {copy}
              </p>
            </div>
          ))}

          <div style={{ paddingTop: '16px' }}>
            <ScallopedButton href={`mailto:${cms.brand.email}`} variant="blue">
              Liên hệ quán
            </ScallopedButton>
          </div>
        </article>
      </section>
    </>
  );
};
