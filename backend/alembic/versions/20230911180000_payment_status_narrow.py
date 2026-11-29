"""Migration to narrow PaymentStatus enum from pending/paid/delivered to pending/paid/failed and convert existing 'delivered' rows to 'paid'."""

from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision = '20230911180000_payment_status_narrow'
down_revision = 'e5f2a8b9c3d7'
branch_labels = None
depends_on = None

def _replace_postgresql_enum(old_values, new_values):
    enum_name = "paymentstatus"
    temporary_name = "paymentstatus_replacement"
    op.execute("ALTER TABLE transactions ALTER COLUMN payment_status DROP DEFAULT")
    sa.Enum(*new_values, name=temporary_name).create(op.get_bind())
    op.execute(
        "ALTER TABLE transactions ALTER COLUMN payment_status TYPE paymentstatus_replacement "
        "USING payment_status::text::paymentstatus_replacement"
    )
    sa.Enum(*old_values, name=enum_name).drop(op.get_bind())
    op.execute("ALTER TYPE paymentstatus_replacement RENAME TO paymentstatus")
    op.execute("ALTER TABLE transactions ALTER COLUMN payment_status SET DEFAULT 'pending'")


def upgrade():
    op.execute("UPDATE transactions SET payment_status='paid' WHERE payment_status='delivered'")
    old_values = ("pending", "paid", "delivered")
    new_values = ("pending", "paid", "failed")
    if op.get_bind().dialect.name == "postgresql":
        # Preserve the published revision ID, which exceeds Alembic's default width.
        op.alter_column("alembic_version", "version_num", type_=sa.String(64))
        _replace_postgresql_enum(old_values, new_values)
        return
    with op.batch_alter_table("transactions") as batch_op:
        batch_op.alter_column(
            "payment_status",
            existing_type=sa.Enum(*old_values, name="paymentstatus"),
            type_=sa.Enum(*new_values, name="paymentstatus"),
            server_default="pending",
        )


def downgrade():
    old_values = ("pending", "paid", "failed")
    new_values = ("pending", "paid", "delivered")
    if op.get_bind().dialect.name == "postgresql":
        _replace_postgresql_enum(old_values, new_values)
        return
    with op.batch_alter_table("transactions") as batch_op:
        batch_op.alter_column(
            "payment_status",
            existing_type=sa.Enum(*old_values, name="paymentstatus"),
            type_=sa.Enum(*new_values, name="paymentstatus"),
            server_default="pending",
        )
