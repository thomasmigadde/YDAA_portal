import django.core.validators
from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('api', '0018_alter_opportunities_category'),
    ]

    operations = [
        migrations.AddField(
            model_name='opportunityapplications',
            name='cv',
            field=models.FileField(
                blank=True,
                null=True,
                upload_to='opportunity-cvs/',
                validators=[
                    django.core.validators.FileExtensionValidator(['pdf', 'doc', 'docx']),
                ],
            ),
        ),
    ]
