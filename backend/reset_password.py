
from getpass import getpass

from pwdlib import PasswordHash
from database import SessionLocal
from models.employee import Employee

password_hash = PasswordHash.recommended()

db = SessionLocal()

try:
    # Find employee ID 7
    employee = (
        db.query(Employee)
        .filter(Employee.employee_id == 9)
        .first()
    )

    if employee is None:
        print("Employee not found.")
    else:
        print("Employee:", employee.employee_name)
        print("Email:", employee.email)

        # Enter a new password
        new_password = getpass("Enter new password: ")
        confirm_password = getpass("Confirm new password: ")

        if new_password != confirm_password:
            print("Passwords do not match.")

        elif len(new_password) < 8:
            print("Password must contain at least 8 characters.")

        else:
            # Generate a new Argon2 hash
            hashed_password = password_hash.hash(new_password)

            # Update database
            employee.password_hash = hashed_password

            db.commit()

            print("Password successfully reset!")

finally:
    db.close()
