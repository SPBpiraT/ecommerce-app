namespace ecommerce_app.backend.web.Models.User
{
    public class UpdateUserProfileRequest
    {
        public string? FirstName { get; set; }
        public string? LastName { get; set; }
        public int? Age { get; set; }
        public DateTime? Birthdate { get; set; }
        public string? City { get; set; }
        public string? Bio { get; set; }
    }
}
