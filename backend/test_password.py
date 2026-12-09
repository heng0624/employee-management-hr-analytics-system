
from getpass import getpass

from pwdlib import PasswordHash
from database import SessionLocal
from models.employee import Employee

password_hash = PasswordHash.recommended()

db = SessionLocal()

try:
    employee = (
        db.query(Employee)
        .filter(Employee.email == "zhengteckheng0624@gmail.com")
        .first()
    )

    if employee is None:
        print("Employee not found")
    else:
        print("Employee found:", employee.email)
        print("Status:", employee.employment_status)
        print("Hash algorithm prefix:", employee.password_hash[:10])

        entered_password = getpass("Enter your password: ")

        result = password_hash.verify(
            entered_password,
            employee.password_hash
        )

        print("Password verification:", result)

finally:
    db.close()
