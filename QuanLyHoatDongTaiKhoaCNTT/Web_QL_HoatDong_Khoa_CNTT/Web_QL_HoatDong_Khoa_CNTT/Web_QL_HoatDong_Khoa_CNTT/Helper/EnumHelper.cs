using System.Runtime.Serialization;

namespace Web_QL_HoatDong_Khoa_CNTT.Helper
{
    public static class EnumHelper
    {
        public static string GetEnumMemberValue<T>(T enumValue)
        {
            var enumType = typeof(T);
            var memberInfo = enumType.GetMember(enumValue.ToString()).FirstOrDefault();
            if (memberInfo != null)
            {
                var attribute = memberInfo.GetCustomAttributes(typeof(EnumMemberAttribute), false)
                                          .Cast<EnumMemberAttribute>()
                                          .FirstOrDefault();
                return attribute?.Value ?? enumValue.ToString();
            }
            return enumValue.ToString();
        }

        public static T? ParseEnumFromEnumMemberValue<T>(string value) where T : struct, Enum
        {
            foreach (var field in typeof(T).GetFields())
            {
                var attribute = Attribute.GetCustomAttribute(field,
                    typeof(EnumMemberAttribute)) as EnumMemberAttribute;

                if (attribute != null)
                {
                    if (attribute.Value == value)
                        return Enum.Parse<T>(field.Name);
                }
                else
                {
                    if (field.Name == value)
                        return Enum.Parse<T>(field.Name);
                }
            }
            return null;
        }
    }
}
