from django.core.exceptions import ValidationError
from django.test import SimpleTestCase
from rest_framework.test import APITestCase

from .models import (
    EventRegistration,
    Events,
    MembershipCategories,
    OpportunityApplications,
    Opportunities,
    Users,
    phone_validator,
)


class UgandaPhoneNumberValidationTests(SimpleTestCase):
    def test_accepts_nine_digit_uganda_mobile_number_starting_with_seven(self):
        self.assertIsNone(phone_validator('+256712345678'))

    def test_rejects_numbers_with_wrong_prefix_or_length(self):
        for phone_number in ('+256812345678', '+25671234567', '+2567123456789'):
            with self.subTest(phone_number=phone_number):
                with self.assertRaises(ValidationError):
                    phone_validator(phone_number)


class AdminContentApiTests(APITestCase):
    def setUp(self):
        self.admin = Users.objects.create_user(
            username='content-admin',
            email='content-admin@example.com',
            password='test-password',
            phone_number='+256777000000',
            address='YDAA Office',
        )
        self.admin.is_staff = True
        self.admin.is_superuser = True
        self.admin.save()
        self.client.force_authenticate(self.admin)

    def test_admin_can_create_edit_and_delete_programme_event_and_opportunity(self):
        programme = self.client.post('/api/admin/programmes/', {
            'title': 'Leadership programme',
            'description': 'A leadership development programme.',
            'start_date': '2027-01-01',
            'end_date': '2027-06-30',
        }, format='json')
        self.assertEqual(programme.status_code, 201)
        programme_id = programme.data['programme_id']
        updated_programme = self.client.patch(
            f'/api/admin/programmes/{programme_id}/',
            {'title': 'Leadership programme 2027'},
            format='json',
        )
        self.assertEqual(updated_programme.status_code, 200)
        self.assertEqual(updated_programme.data['title'], 'Leadership programme 2027')

        event = self.client.post('/api/admin/events/', {
            'title': 'Annual meeting',
            'description': 'YDAA annual meeting.',
            'posted_date': '2027-01-01',
            'location': 'Kampala',
            'deadline': '2027-02-01',
        }, format='json')
        self.assertEqual(event.status_code, 201)
        updated_event = self.client.patch(
            f"/api/admin/events/{event.data['event_id']}/",
            {'location': 'Entebbe'},
            format='json',
        )
        self.assertEqual(updated_event.status_code, 200)
        self.assertEqual(updated_event.data['location'], 'Entebbe')

        opportunity = self.client.post('/api/admin/opportunities/', {
            'title': 'Research fellowship',
            'description': 'Applications are open.',
            'opportunity_date': '2027-01-01',
            'deadline': '2027-03-01',
            'approval_status': 'published',
        }, format='json')
        self.assertEqual(opportunity.status_code, 201)
        self.assertEqual(opportunity.data['user_id'], self.admin.id)
        self.assertEqual(opportunity.data['approved_by'], self.admin.username)
        updated_opportunity = self.client.patch(
            f"/api/admin/opportunities/{opportunity.data['saved_opp_id']}/",
            {'approval_status': 'pending'},
            format='json',
        )
        self.assertEqual(updated_opportunity.status_code, 200)
        self.assertEqual(updated_opportunity.data['approval_status'], 'pending')

        for path in (
            f"/api/admin/programmes/{programme_id}/",
            f"/api/admin/events/{event.data['event_id']}/",
            f"/api/admin/opportunities/{opportunity.data['saved_opp_id']}/",
        ):
            self.assertEqual(self.client.delete(path).status_code, 204)

    def test_regular_user_cannot_access_admin_content_api(self):
        member = Users.objects.create_user(
            username='content-member',
            email='content-member@example.com',
            password='test-password',
            phone_number='+256777000001',
            address='Kampala',
        )
        self.client.force_authenticate(member)
        response = self.client.get('/api/admin/programmes/')
        self.assertEqual(response.status_code, 403)

    def test_admin_can_edit_membership_category_requirements_and_fee(self):
        category = MembershipCategories.objects.create(
            category_name='Student membership',
            description='Membership for enrolled students.',
            fee='0.00',
            requires_chapter=False,
            requires_student_proof=True,
        )

        response = self.client.patch(
            f'/api/admin/membership-categories/{category.category_id}/',
            {
                'description': 'Free membership for verified students.',
                'fee': '0.00',
                'requires_chapter': False,
                'requires_student_proof': True,
            },
            format='json',
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.data['description'],
            'Free membership for verified students.',
        )
        self.assertEqual(response.data['fee'], '0.00')
        self.assertFalse(response.data['requires_chapter'])
        self.assertTrue(response.data['requires_student_proof'])

    def test_visitor_cannot_register_for_an_event_without_signing_in(self):
        event = Events.objects.create(
            title='Public event',
            description='An upcoming public event.',
            posted_date='2027-01-01',
            location='Kampala',
            deadline='2027-02-01',
        )
        self.client.force_authenticate(user=None)
        response = self.client.post(f'/api/events/{event.event_id}/register/', {}, format='json')
        self.assertIn(response.status_code, (401, 403))
        self.assertEqual(EventRegistration.objects.filter(event_id=event).count(), 0)

    def test_signed_in_event_registration_requires_and_saves_attendee_details(self):
        event = Events.objects.create(
            title='Member event',
            description='An upcoming members event.',
            posted_date='2027-01-01',
            location='Kampala',
            deadline='2027-02-01',
        )
        path = f'/api/events/{event.event_id}/register/'
        missing_details = self.client.post(path, {}, format='json')
        self.assertEqual(missing_details.status_code, 400)
        self.assertEqual(EventRegistration.objects.filter(event_id=event).count(), 0)

        response = self.client.post(path, {
            'attendee_first_name': 'Taylor',
            'attendee_last_name': 'Member',
            'attendee_email': 'taylor@example.com',
            'attendee_phone_number': '+256777000002',
            'organization': 'YDAA',
            'notes': 'Vegetarian meal, please.',
            'accessibility_needs': 'Step-free access.',
        }, format='json')
        self.assertEqual(response.status_code, 201)
        registration = EventRegistration.objects.get(event_id=event, user_id=self.admin)
        self.assertEqual(registration.attendee_email, 'taylor@example.com')
        self.assertEqual(registration.attendee_first_name, 'Taylor')
        self.assertEqual(registration.organization, 'YDAA')
        self.assertEqual(registration.accessibility_needs, 'Step-free access.')

    def test_signed_in_user_can_apply_once_for_an_open_published_opportunity(self):
        opportunity = Opportunities.objects.create(
            user_id=self.admin,
            title='Open fellowship',
            description='A current fellowship opportunity.',
            opportunity_date='2026-01-01',
            deadline='2027-01-01',
            approved_by=self.admin.username,
            approval_status='published',
        )
        response = self.client.post('/api/opportunity-applications/', {
            'opportunity_id': opportunity.saved_opp_id,
            'notes': 'I am interested in applying.',
        }, format='json')
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data['opportunity_title'], opportunity.title)
        self.assertEqual(
            OpportunityApplications.objects.filter(
                user_id=self.admin,
                opportunity_id=opportunity,
            ).count(),
            1,
        )

        duplicate = self.client.post('/api/opportunity-applications/', {
            'opportunity_id': opportunity.saved_opp_id,
        }, format='json')
        self.assertEqual(duplicate.status_code, 409)
