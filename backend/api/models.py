from django.db import models
from django.conf import settings 
from django.contrib.auth.models import AbstractUser
from django.core.validators import RegexValidator
from django.core.validators import RegexValidator, FileExtensionValidator

# Create your models here.

class DirectMessage(models.Model):
    sender = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="sent_direct_messages",
    )
    recipient = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="received_direct_messages",
    )
    body = models.TextField(max_length=5000)
    sent_at = models.DateTimeField(auto_now_add = True)
    read_at = models.DateTimeField(blank=True, null=True)

    class Meta:
        ordering = ["sent_at"]
        indexes = [
            models.Index(fields= ["sender","recipient","sent_at"]),
            models.Index(fields = ["recipient", "read_at"]),
        ]

class InAppNotification(models.Model):
    recipient = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete= models.CASCADE,
        related_name="in_app_notifications",

    )
    title = models.CharField(max_length=150)
    body = models.CharField(max_length=500)
    link = models.CharField(max_length=500, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    read_at = models.DateTimeField(blank=True,null=True)
    message = models.ForeignKey(
        DirectMessage,
        on_delete=models.CASCADE,
        blank=True,
        null=True,
        related_name = "notifications",

    )

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["recipient","read_at","created_at"])
        ]

    def __str__(self):
        return f"{self.title} for {self.recipient}"    
    
phone_validator =RegexValidator(
    regex = r'^\+?2567\d{8}$',
    message = "Enter a Ugandan mobile number with country code 256 and 9 digits starting with 7."
)
class Users(AbstractUser):
    email = models.EmailField(unique=True)
    first_name = models.CharField(max_length = 30)
    last_name = models.CharField(max_length = 30)
    phone_number = models.CharField(max_length = 15, validators =[phone_validator],blank=False, null=False)
    address = models.CharField(max_length = 255, blank=False, null=False)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    country = models.CharField(max_length=100, blank=True)
    institution = models.CharField(max_length=255, blank=True)
    can_offer = models.TextField(blank = True)
    looking_for = models.TextField(blank=True)
    recommendation_opt_in = models.BooleanField(default=False)
    ACCOUNT_TYPE_CHOICES = [
        ("individual","Individual"),
        ("partner","Partner")
    ]
    account_type = models.CharField(
        max_length=20,
        choices = ACCOUNT_TYPE_CHOICES,
        default="individual",
    )
    bio = models.TextField(blank=True)
    interests = models.TextField(blank=True)
    photo = models.ImageField(upload_to='profile-photos/', blank=True, null=True)
    cv = models.FileField(upload_to='member-cvs/',
                           blank=True,
                           null=True,
                           validators=[FileExtensionValidator(["pdf","doc","docx"])]
                           )
    member_id = models.CharField(max_length=30, unique=True, blank=True, null=True)
    alumni = models.BooleanField(default=False)
    fellow = models.BooleanField(default=False)

    def __str__(self):
        full_name = self.get_full_name()
        return full_name or self.username or self.email

    class Meta:
        verbose_name = 'User'
        verbose_name_plural = 'Users'
        ordering = ['username']

class Roles(models.Model):
    role_id = models.AutoField(primary_key=True)
    role_name = models.CharField(max_length=50, unique=True)

    def __str__(self):
        return self.role_name

    class Meta:
        verbose_name = 'Role'
        verbose_name_plural = 'Roles'
        ordering = ['role_name']

class UserRoles(models.Model):
    user_role_id = models.AutoField(primary_key=True)
    user_id = models.ForeignKey(Users, on_delete = models.CASCADE)
    role_id = models.ForeignKey(Roles, on_delete = models.CASCADE)
    assigned_at = models.DateTimeField(auto_now_add =True)

    class Meta:
        unique_together = ('user_id', 'role_id')
        verbose_name = 'User Role'
        verbose_name_plural = 'User Roles'

    def __str__(self):
        return f"UserRole: {self.user_id.username} - {self.role_id.role_name}"
   

class MembershipCategories(models.Model):
    
    requires_student_proof = models.BooleanField(default =False)
    category_id = models.AutoField(primary_key=True)
    category_name = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=False, null=False)  
    fee = models.DecimalField(max_digits=10, decimal_places=2, blank=False, null=False)


    def __str__(self):
        return self.category_name

    class Meta:
        verbose_name = 'Membership Category'
        verbose_name_plural = 'Membership Categories'
        ordering = ['category_name']

class Memberships(models.Model):
    membership_id = models.AutoField(primary_key=True)
    user_id = models.ForeignKey(Users, on_delete=models.CASCADE)
    category_id = models.ForeignKey(MembershipCategories, on_delete=models.CASCADE)
    start_date = models.DateField(blank=False, null=False)
    end_date = models.DateField(blank=False, null=False)
    status = models.CharField(max_length=20, 
                              choices=[('active', 'Active'), ('inactive', 'Inactive')],
                                default='active')      
    payment_status = models.CharField(max_length=20,
                                      choices=[('paid', 'Paid'), ('unpaid', 'Unpaid')], default='unpaid')

    def __str__(self):
        return f"Membership: {self.user_id.username} - {self.category_id.category_name}"

    class Meta:
        verbose_name = 'Membership'
        verbose_name_plural = 'Memberships'
        ordering = ['start_date']

class Payments(models.Model):
    payment_id = models.AutoField(primary_key=True)
    membership_id = models.ForeignKey(Memberships, on_delete=models.CASCADE)
    user_id = models.ForeignKey(Users, on_delete=models.CASCADE)
    amount = models.DecimalField(max_digits=10, decimal_places=2, blank=False, null=False)
    payment_method = models.CharField(max_length=50, blank=False, null=False)
    transaction_id = models.CharField(max_length=100, unique=True, blank=False, null=False)
    status = models.CharField(max_length =20, choices =
                              [('successful','Successful'),('failed','Failed'),
                                ('pending', 'Pending')], default='pending')
    payment_date = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Payment: {self.user_id.username} - {self.amount} - {self.status}"
    

    class Meta:
        verbose_name = 'Payment'
        verbose_name_plural = 'Payments'
        ordering = ['payment_date'] 


class DiscountCodes(models.Model):
    code_id = models.AutoField(primary_key=True)
    code_string = models.TextField(blank=False, null=False)
    discount_percent = models.DecimalField(max_digits=5, decimal_places=2, blank=False, null=False)
    valid_from = models.DateField(blank=False, null=False)
    valid_until = models.DateField(blank=False, null=False)
    is_active = models.BooleanField(default=True)    


class Programmes(models.Model):
    poster = models.ImageField(
            upload_to="posters/programmes/",
            null = True,
            validators=[FileExtensionValidator(["jpg","jpeg","png","webp"])]
        )
    programme_id = models.AutoField(primary_key=True)
    title = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=False, null=False)
    start_date = models.DateField(blank=False, null=False)
    end_date = models.DateField(blank=False, null=False)


class ProgrammeApplications(models.Model):  
    application_id = models.AutoField(primary_key=True)
    programme_id = models.ForeignKey(Programmes, on_delete=models.CASCADE)
    user_id = models.ForeignKey(Users, on_delete=models.CASCADE)
    application_date = models.DateField(auto_now_add=True)
    status = models.CharField(max_length=20, choices=[('pending', 'Pending'), ('approved', 'Approved'), ('rejected', 'Rejected')], default='pending' )
    notes = models.TextField(blank=True, null=True)


class ApplicationReviews(models.Model):
    review_id = models.AutoField(primary_key=True)
    application_id = models.ForeignKey(ProgrammeApplications, on_delete=models.CASCADE)
    reviewer_id = models.ForeignKey(Users, on_delete=models.CASCADE)
    review_date = models.DateField(auto_now_add=True)
    comments = models.TextField(blank=True, null=True)
    rating = models.IntegerField(blank=True, null=True, validators=[RegexValidator(regex=r'^[1-5]$', message='Rating must be an integer between 1 and 5')])


class Opportunities(models.Model):
    CATEGORY_CHOICES={
        ('fellowship','Fellowship'),
        ('internship','Internship'),
        ('scholarship','Scholarship'),
        ('call_for_papers','Call for papers'),
        ('other','Other'),
    }

    category = models.CharField(max_length=30,choices=CATEGORY_CHOICES)
    saved_opp_id = models.AutoField(primary_key=True)
    user_id = models.ForeignKey(Users, on_delete=models.CASCADE)
    title = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=False, null=False)
    opportunity_date = models.DateField(blank=False, null=False)
    poster = models.ImageField(
        upload_to="posters/opportunities/",
        null = True,
        validators=[FileExtensionValidator(["jpg","jpeg","png","webp"])]
    )
    deadline = models.DateField(blank=False, null=False)
    approved_by = models.CharField(max_length = 20, blank = False, null = False )
    approval_status = models.CharField(max_length=20, choices=[('pending', 'Pending'), ('approved', 'Approved'), ('rejected', 'Rejected'), ('published', 'Published')], default='pending')


class OpportunityApplications(models.Model):
    application_id = models.AutoField(primary_key=True)
    opportunity_id = models.ForeignKey(Opportunities, on_delete=models.CASCADE)
    user_id = models.ForeignKey(Users, on_delete=models.CASCADE)
    application_date = models.DateField(auto_now_add=True)
    status = models.CharField(
        max_length=20,
        choices=[
            ('pending', 'Pending'),
            ('approved', 'Approved'),
            ('rejected', 'Rejected'),
        ],
        default='pending',
    )
    notes = models.TextField(blank=True)
    cv = models.FileField(
        upload_to='opportunity-cvs/',
        blank=True,
        null=True,
        validators=[FileExtensionValidator(['pdf', 'doc', 'docx'])],
    )

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=('opportunity_id', 'user_id'),
                name='unique_opportunity_application_per_user',
            ),
        ]


class Events(models.Model):
    event_id = models.AutoField(primary_key=True)
    poster = models.ImageField(
            upload_to="posters/events/",
            null = True,
            validators=[FileExtensionValidator(["jpg","jpeg","png","webp"])]
        )
    title = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=False, null=False)
    posted_date = models.DateField(blank=False, null=False)
    location = models.CharField(max_length=255, blank=False, null=False)  
    deadline = models.DateField(blank=False, null=False)
    status = models.CharField(
        max_length=10,
        choices=[('draft', 'Draft'), ('published', 'Published')],
        default='published',
    )


class EventRegistration(models.Model):
    registration_id = models.AutoField(primary_key=True)
    event_id = models.ForeignKey(Events, on_delete=models.CASCADE)
    user_id = models.ForeignKey(Users, on_delete=models.CASCADE)
    attendee_first_name = models.CharField(max_length=30, blank=True)
    attendee_last_name = models.CharField(max_length=30, blank=True)
    attendee_email = models.EmailField(blank=True)
    attendee_phone_number = models.CharField(max_length=30, blank=True)
    organization = models.CharField(max_length=255, blank=True)
    notes = models.TextField(blank=True)
    accessibility_needs = models.TextField(blank=True)
    registration_date = models.DateField(auto_now_add=True)
    date = models.DateField(auto_now_add=True)
    payment_status = models.CharField(max_length=20, choices=[('paid', 'Paid'), ('unpaid', 'Unpaid')], default='unpaid')

class EventRegistrationList(models.Model):
    registration_id = models.AutoField(primary_key=True)
    user_id = models.ForeignKey(Users, on_delete=models.CASCADE)
    date = models.DateField(blank=False, null=False)
    max_capacity = models.PositiveIntegerField(blank=False, null=False)
    location = models.CharField(max_length=255, blank=False, null=False)
    registration_fee = models.DecimalField(max_digits=10, decimal_places=2, blank=False, null=False)

class NewsPosts(models.Model):
    news_id = models.AutoField(primary_key=True)
    title = models.CharField(max_length=100, unique=True)
    content = models.TextField(blank=False, null=False)
    publication_date = models.DateField(auto_now_add=True)
    author_id = models.ForeignKey(Users, on_delete=models.CASCADE)
    status = models.CharField(
        max_length=10,
        choices=[('draft', 'Draft'), ('published', 'Published')],
        default='published',
    )

class Communications(models.Model):
    comm_id = models.AutoField(primary_key=True)
    recipient_list = models.TextField(blank=False, null=False)
    subject = models.CharField(max_length=100, blank=False, null=False)
    body = models.TextField(blank=False, null=False)
    sent_date = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=20, choices=[('sent', 'Sent'), ('failed', 'Failed')], default='sent')


class Resources(models.Model):
    resource_id = models.AutoField(primary_key=True)
    title = models.CharField(max_length=100, unique=True)
    upload_date = models.DateField(auto_now_add=True)
    type = models.CharField(max_length=50, blank=False, null=False)
    url = models.URLField(blank=True, null=True)
    uploaded_by = models.ForeignKey(Users, on_delete=models.CASCADE)


class AuditLogs(models.Model):
    log_id = models.AutoField(primary_key=True)
    user_id = models.ForeignKey(Users, on_delete=models.CASCADE)
    action = models.CharField(max_length=255, blank=False, null=False)
    timestamp = models.DateTimeField(auto_now_add=True)   
    ip_address = models.GenericIPAddressField(blank=True, null=True)
    entity_table = models.CharField(max_length=100, blank=True, null=True) 


class MembershipApplications(models.Model):
    application_id = models.AutoField(primary_key=True)
    user_id = models.ForeignKey(
        Users,
        on_delete=models.CASCADE,
        related_name='membership_applications',
    )
    category_id = models.ForeignKey(
        
        MembershipCategories,
        on_delete=models.PROTECT,
    )

    student_proof = models.FileField(
        upload_to = 'student-proofs/',
        blank = True,
        null = True, 
        validators = [FileExtensionValidator(['pdf', 'jpg','jpeg','png'])]
    )
    status = models.CharField(
        max_length=30,
        choices=[
            ('submitted', 'Submitted'),
            ('approved', 'Approved'),
            ('rejected', 'Rejected'),
            ('more_information', 'More information required'),
        ],
        default='submitted',
    )
    reviewer_notes = models.TextField(blank=True)
    submitted_at = models.DateTimeField(auto_now_add=True)
    reviewed_at = models.DateTimeField(blank=True, null=True)


