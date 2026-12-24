from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('api', '0016_alter_opportunities_category'),
    ]

    operations = [
        migrations.AddField(
            model_name='newsposts',
            name='status',
            field=models.CharField(
                choices=[('draft', 'Draft'), ('published', 'Published')],
                default='published',
                max_length=10,
            ),
        ),
    ]
