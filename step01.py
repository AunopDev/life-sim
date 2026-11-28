# ---------- 1) ตั้งค่าเริ่มต้น ----------
player_name = input("คุณชื่อว่าอะไร : ")

money = 1000
reputation = 50
corruption = 0

print(f"สวัสดี {player_name}\n"
      f"เงิน : {money} บาท\n"
      f"Reputation : {reputation}\n"
      f"Corruption : {corruption}")

# ---------- 2) เหตุการณ์เจอเงิน ----------
print("\nคุณเจอเงิน 500 บาทระหว่างทางกลับบ้าน")
choice = input("พิมพ์ 1 เพื่อเก็บไว้ หรือ 2 เพื่อส่งคืน หรือ 3 เพื่อเอาครึ่งเดียว : ")

if choice == "1":
    print("คุณเก็บเงินไว้เอง")
    money = money + 500
    corruption = corruption + 50
    reputation = reputation - 50
elif choice == "2":
    print("คุณส่งเงินคืนเจ้าของ")
    reputation = reputation + 20
elif choice == "3":
    print("ขอครึ่งเดียวละกัน")
    money = money + 250
    corruption = corruption + 25
    reputation = reputation - 25
else:
    print("คุณลังเล แล้วเดินผ่านไป")

print(f"\nเงิน : {money} บาท\n"
      f"Reputation : {reputation}\n"
      f"Corruption : {corruption}")

# ---------- 3) บริจาควัด ----------
charity = input("\nคุณจะบริจาคให้วัดกี่บาท : ")

if not charity.isdecimal():
    print("กรุณาพิมพ์เป็นตัวเลขจำนวนเต็มที่ไม่ติดลบ")
elif int(charity) > money:
    print("เงินไม่พอ บริจาคไม่ได้")
else:
    money = money - int(charity)
    print(f"คุณบริจาค {charity} บาท")

print(f"ตอนนี้คุณมีเงินเหลือ {money} บาท")