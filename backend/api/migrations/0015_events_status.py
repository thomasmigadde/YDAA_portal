from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('api', '0014_opportunities_category'),
    ]

    operations = [
        migrations.AddField(
            model_name='events',
            name='status',
            field=models.CharField(
                choices=[('draft', 'Draft'), ('published', 'Published')],
                default='published',
                max_length=10,
            ),
        ),
    ]
