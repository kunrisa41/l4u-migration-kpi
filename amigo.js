import { mountTableQr } from './tableqr.js';
import { mountTzTool } from './tztool.js';
// Food Amigo training guides (assets live in the private Supabase bucket "guides")
export const AMIGO_GUIDES = [
{
"id": "first-connect",
"aud": "internal",
"page": "building",
"also": [
"billing"
],
"title": "How to connect FIRST Delivery to Food Amigo",
"sub": "ภายใน · แบบใหม่ (24 ธ.ค. 2026) · Order Methods › Delivery: External drivers fleet (FIRST) + เปิด FIRST → ลบโซนส่งเดิมทั้งหมด → เหลือโซน External delivery → Brands ขึ้น Ready",
"video": "amigo/first-connect/video4.mp4",
"mins": 2,
"sections": [
{
"t": "เปิด FIRST",
"from": 1,
"to": 3
},
{
"t": "โซนส่ง",
"from": 4,
"to": 6
},
{
"t": "เช็กผล",
"from": 7,
"to": 7
}
],
"steps": [
{
"n": 1,
"t": "เลือกร้าน",
"d": "เปิด restaurant.orders-portal.com แล้วเลือกร้านที่ช่องซ้ายบน · ในหน้า Brands คอลัมน์ FIRST ของร้านยังเป็น Off",
"en": "Pick the restaurant",
"ed": "Open restaurant.orders-portal.com and choose the restaurant at the top left. In Brands, its FIRST column still shows Off.",
"img": "amigo/first-connect/v3/s01.jpg",
"at": 3.5
},
{
"n": 2,
"t": "Delivery mode: FIRST",
"d": "Order settings › Order Methods › แท็บ Delivery · Delivery mode เลือก External drivers fleet (FIRST) · เปิดสวิตช์ FIRST · กด Save แล้วกด Confirm",
"en": "Delivery mode: FIRST",
"ed": "Open Order settings, Order Methods, then the Delivery tab. In Delivery mode, choose External drivers fleet, FIRST. Turn on the FIRST toggle, click Save, then Confirm.",
"img": "amigo/first-connect/v3/s02.jpg",
"at": 13.3
},
{
"n": 3,
"t": "รอจนขึ้น Ready",
"d": "จะขึ้น Setting up at FIRST · รอสักครู่จนขึ้น \"Ready. FIRST couriers deliver this location's orders.\"",
"en": "Wait for Ready",
"ed": "It says Setting up at FIRST. Wait a few seconds until it says: Ready. FIRST couriers deliver this location's orders.",
"img": "amigo/first-connect/v3/s03.jpg",
"at": 24.4
},
{
"n": 4,
"t": "ลบโซนส่งเดิมทั้งหมด",
"d": "เลื่อนลงไปที่ Delivery zones · ลบโซนเดิมทุกโซน: เปิดโซน › กดถังขยะ › Confirm · ทำจนไม่เหลือโซน",
"en": "Delete the old delivery zones",
"ed": "Scroll down to Delivery zones. Delete every old zone: open it, click the bin, then Confirm. Keep going until no zones are left.",
"img": "amigo/first-connect/v3/s04.jpg",
"at": 33.7
},
{
"n": 5,
"t": "ปิดแล้วเปิด FIRST ใหม่",
"d": "ถ้ายังไม่เห็นโซน External delivery: เลือก Restaurant drivers fleet › Save › รีเฟรชหน้า › เลือก External drivers fleet (FIRST) เปิดสวิตช์ › Save จนขึ้น Ready",
"en": "Switch FIRST off and on again",
"ed": "If the External delivery zone does not show yet, choose Restaurant drivers fleet and Save. Refresh the page. Then choose External drivers fleet, FIRST again, turn it on, and Save until it says Ready.",
"img": "amigo/first-connect/v3/s05.jpg",
"at": 44.6
},
{
"n": 6,
"t": "เช็กโซน External delivery",
"d": "Delivery zones จะเหลือโซนเดียวชื่อ External delivery · เปิดดู: Fee paid by restaurant 0 · Minimum order 20 · Maximum order 750 · กด Save",
"en": "Check the External delivery zone",
"ed": "Delivery zones now has one zone, External delivery. Open it and check the values: fee paid by restaurant 0, minimum order 20, maximum order 750. Then click Save.",
"img": "amigo/first-connect/v3/s06.jpg",
"at": 59.7
},
{
"n": 7,
"t": "เช็กว่า Brands ขึ้น Ready",
"d": "เปิด Brands · ร้านขึ้น Ready ในคอลัมน์ FIRST · Order Methods › Delivery ขึ้น Ready และเหลือโซนเดียว External delivery (5 km)",
"en": "Check Ready in Brands",
"ed": "Open Brands. The restaurant now shows Ready in the FIRST column. In Order Methods, Delivery says Ready, and the only zone is External delivery, five kilometres.",
"img": "amigo/first-connect/v3/s07.jpg",
"at": 73.5
}
]
},
{
"id": "customer-db",
"aud": "internal",
"page": "building",
"title": "How to Transfer Customer Database from GF to Food Amigo",
"sub": "ภายใน · Export รายชื่อลูกค้า (Clients) จาก GloriaFood เป็นไฟล์ CSV แล้ว Import เข้า Food Amigo › Marketing › Guests",
"video": "amigo/customer-db/video.mp4",
"mins": 1.5,
"sections": [
{
"t": "Export จาก GloriaFood",
"from": 1,
"to": 5
},
{
"t": "Import เข้า Food Amigo",
"from": 6,
"to": 10
}
],
"steps": [
{
"n": 1,
"t": "เช็ก Guests ใน Food Amigo",
"d": "Restaurant portal → Marketing → Guests · ก่อน import จะขึ้น No guests yet",
"en": "Food Amigo · Guests",
"ed": "First, check the store in Food Amigo. Open Marketing, then Guests. The guest list is empty.",
"img": "amigo/customer-db/s01.jpg",
"at": 2.5
},
{
"n": 2,
"t": "เปิดหลังบ้านร้านใน PartnerNet",
"d": "GloriaFood PartnerNet → Restaurants → Management → ค้นหาชื่อร้าน → กดไอคอนรูปคน เพื่อเข้าหลังบ้านร้าน",
"en": "GloriaFood · PartnerNet",
"ed": "In GloriaFood PartnerNet, go to Restaurants, Management. Search for the store, and click the person icon to open its admin.",
"img": "amigo/customer-db/s02.jpg",
"at": 12.1
},
{
"n": 3,
"t": "เปิด Reports",
"d": "หลังบ้านร้านเปิดที่ Setup → กดไอคอน Reports (รูปกราฟ) แถบซ้าย",
"en": "GloriaFood · Store admin",
"ed": "The store admin opens on Setup. Click the Reports icon, the chart, on the left.",
"img": "amigo/customer-db/s03.jpg",
"at": 20.3
},
{
"n": 4,
"t": "List View › Clients",
"d": "Reports → List View → Clients · รายชื่อลูกค้าทั้งหมด (ชื่อ, อีเมล, เบอร์, ออเดอร์ล่าสุด, ยอดใช้จ่าย)",
"en": "GloriaFood · Clients",
"ed": "Under List View, click Clients. This is the store's full customer list.",
"img": "amigo/customer-db/s04.jpg",
"at": 25.5
},
{
"n": 5,
"t": "Export เป็นไฟล์ CSV",
"d": "กด Export ด้านล่าง → Save ไฟล์ CSV ลง Downloads (ชื่อไฟล์มีเลขร้าน + ชื่อร้าน + ที่อยู่)",
"en": "Save the CSV file",
"ed": "Click Export at the bottom and save the CSV file to Downloads.",
"img": "amigo/customer-db/s05.jpg",
"at": 29.5
},
{
"n": 6,
"t": "Guests › Import",
"d": "กลับ Food Amigo → Marketing → Guests → กด Import มุมขวาบน",
"en": "Food Amigo · Import",
"ed": "Back in Food Amigo, on Guests, click Import at the top right.",
"img": "amigo/customer-db/s06.jpg",
"at": 47.9
},
{
"n": 7,
"t": "เลือกไฟล์ CSV",
"d": "กดพื้นที่ Upload (รองรับ .csv .xls .xlsx) → เลือกไฟล์ที่ Export มา → Open",
"en": "Food Amigo · Import",
"ed": "Click the upload area, choose the file you just exported, and click Open.",
"img": "amigo/customer-db/s07.jpg",
"at": 51.8
},
{
"n": 8,
"t": "รอ Import",
"d": "ขึ้น The import is in progress · มีแจ้งเตือน Slack เมื่อเสร็จ → กด Open guest list",
"en": "Import in progress",
"ed": "The import starts. A Slack notification is sent when it's finished. Then click Open guest list.",
"img": "amigo/customer-db/s08.jpg",
"at": 60.4
},
{
"n": 9,
"t": "ลูกค้าเข้า Guests แล้ว",
"d": "รายชื่อลูกค้าขึ้นใน Guests · คนที่ยอมรับการตลาดจะขึ้น Subscribed = Yes, Subscribed from = import",
"en": "Guests imported",
"ed": "All the customers are now in Guests.",
"img": "amigo/customer-db/s09.jpg",
"at": 69.8
},
{
"n": 10,
"t": "เช็กจำนวนครบ",
"d": "ไปหน้าสุดท้าย เช็กว่าจำนวนลูกค้าเท่ากับใน GloriaFood (Clients)",
"en": "Guests imported",
"ed": "Go to the last page to check the whole list came over.",
"img": "amigo/customer-db/s10.jpg",
"at": 76.1
}
]
},
{
"id": "create-store",
"aud": "internal",
"page": "building",
"title": "How to Create Account",
"sub": "สร้างร้านใหม่ด้วย Launch แบบใหม่ (Bring your next restaurant over) · ตัวอย่าง: Pho Time, Wetherill Park",
"video": "amigo/create-store/video-c4.mp4",
"mins": 15,
"sections": [
{
"t": "สร้างร้านใหม่ (Launch แบบใหม่)",
"from": 1,
"to": 6
},
{
"t": "Restaurant basics & Ordering methods",
"from": 7,
"to": 17
},
{
"t": "เมนู",
"from": 18,
"to": 21
},
{
"t": "Taking orders · ข้อมูลร้าน · Stripe",
"from": 22,
"to": 27
},
{
"t": "Offers & Go live",
"from": 28,
"to": 32
},
{
"t": "ตั้งค่าหลัง Go live",
"from": 33,
"to": 42
},
{
"t": "สร้างเว็บไซต์",
"from": 43,
"to": 50
}
],
"steps": [
{
"n": 1,
"t": "เริ่มสร้างร้านใหม่",
"d": "ใน Restaurant Portal เปิด Dashboard แล้วกด New Restaurant",
"en": "Start a new restaurant",
"ed": "In the restaurant portal, open the dashboard, then click New Restaurant.",
"img": "amigo/create-store/v2/s01.jpg",
"at": 5
},
{
"n": 2,
"t": "เลือกแค่เรื่องโปร",
"d": "Same as …: ดูแค่เรื่องโปร จะเอา Launch offers และ Loyalty points ที่ระบบเสนอหรือไม่ (ดูจากระบบเก่า) ห้ามกด Same brand เด็ดขาด เพราะจะใช้เมนู โลโก้ และเว็บร่วมกับร้านอื่น",
"en": "Only decide on the promos",
"ed": "Same as Thai Kasinee: only decide on the promos. Keep Launch offers and Loyalty points if the OLD store had them, untick them if not. Never tick Same brand. It shares another store's menu, logo and web address.",
"img": "amigo/create-store/v3/s02.jpg",
"at": 14
},
{
"n": 3,
"t": "ค้นหาร้าน",
"d": "พิมพ์ชื่อร้าน แล้วเลือกร้านที่ที่อยู่ตรง ข้อมูลดึงมาจาก Google",
"en": "Find the restaurant",
"ed": "Type the restaurant name, and pick the one with the right address. The details come from Google.",
"img": "amigo/create-store/v3/s03.jpg",
"at": 40
},
{
"n": 4,
"t": "ระบบนำเข้าข้อมูลเอง",
"d": "ระบบดึงที่อยู่ เวลาเปิด เบอร์โทร รูป และเมนูให้เอง รอประมาณ 1 นาที",
"en": "Import runs by itself",
"ed": "Food Amigo imports the address, opening hours, phone, photos and menu. Wait about one minute.",
"img": "amigo/create-store/v2/s04.jpg",
"at": 59
},
{
"n": 5,
"t": "หน้าสั่งอาหารพร้อมแล้ว",
"d": "กด Take me to my ordering page ดูหน้าร้าน แล้วกด Looks good, take me to the dashboard",
"en": "Ordering page is ready",
"ed": "Click Take me to my ordering page. Have a look, then click Looks good, take me to the dashboard.",
"img": "amigo/create-store/v2/s05.jpg",
"at": 81
},
{
"n": 6,
"t": "เปิด Launch checklist",
"d": "เข้า Dashboard แล้วไปที่ Launch จะเห็นรายการ Get … live ที่ต้องทำก่อนเปิดร้าน",
"en": "Open the Launch checklist",
"ed": "The dashboard opens. Go to Launch. The Get live checklist shows the steps before go-live.",
"img": "amigo/create-store/v2/s06.jpg",
"at": 103
},
{
"n": 7,
"t": "หาโลโก้",
"d": "ค้นชื่อร้านใน Google เปิดเพจ Facebook ของร้าน แล้วเปิดรูปโปรไฟล์",
"en": "Find the logo",
"ed": "Find the logo. Search the restaurant on Google, open its Facebook page, and open the profile picture.",
"img": "amigo/create-store/v2/s07.jpg",
"at": 123
},
{
"n": 8,
"t": "แคปโลโก้",
"d": "แคปหน้าจอเฉพาะโลโก้ด้วย Command + Shift + 4",
"en": "Screenshot the logo",
"ed": "Take a screenshot of the logo with Command, Shift, 4.",
"img": "amigo/create-store/v2/s08.jpg",
"at": 150
},
{
"n": 9,
"t": "อัปโหลดโลโก้",
"d": "กลับมาที่ Restaurant basics กด Upload a logo แล้วเลือกรูปที่แคปไว้",
"en": "Upload the logo",
"ed": "Back in Restaurant basics, click Upload a logo, and choose the screenshot.",
"img": "amigo/create-store/v2/s09.jpg",
"at": 166
},
{
"n": 10,
"t": "เลือกสีแบรนด์",
"d": "กด Change colour เลือกสีจากโลโก้ ตรวจรูปและประเภทอาหาร แล้วกด Save",
"en": "Pick the brand colour",
"ed": "Click Change colour, and pick a colour from the logo. Check the photos and cuisine, then Save.",
"img": "amigo/create-store/v2/s10.jpg",
"at": 183
},
{
"n": 11,
"t": "Ordering methods: Pickup",
"d": "Pickup เปิดอยู่ ตั้งเวลาเตรียมอาหารและเวลารับเองให้เหมือนระบบเก่า",
"en": "Ordering methods: Pickup",
"ed": "Ordering methods. Pickup is on. Set the preparation time and the pickup times, the same as the OLD system.",
"img": "amigo/create-store/v2/s11.jpg",
"at": 203
},
{
"n": 12,
"t": "Delivery",
"d": "ถ้าระบบเก่ามีส่ง ให้เปิด Delivery ใส่โซนแรกพร้อมค่าส่งและยอดขั้นต่ำ โซนที่เหลือ Recorder จะ copy จากระบบเก่าให้ทีหลัง",
"en": "Delivery",
"ed": "Turn on Delivery if the OLD store delivers. Add one zone with the delivery fee and minimum order. The Recorder copies all the OLD zones later.",
"img": "amigo/create-store/v2/s12.jpg",
"at": 225
},
{
"n": 13,
"t": "เทียบกับระบบเก่า",
"d": "ดูในระบบเก่า Services & opening hours: Delivery zones, Table reservation และ On premise",
"en": "Check services in OLD",
"ed": "Compare with the OLD admin, Services and opening hours: delivery zones, table reservation, and on premise.",
"img": "amigo/create-store/v2/s13.jpg",
"at": 236
},
{
"n": 14,
"t": "Scheduled orders",
"d": "เปิด ASAP และ Scheduled orders สั่งล่วงหน้าได้ 7 วัน แล้วกด Save",
"en": "Scheduled orders",
"ed": "Keep ASAP and Scheduled orders on, with order ahead up to seven days. Then Save.",
"img": "amigo/create-store/v2/s14.jpg",
"at": 258
},
{
"n": 15,
"t": "เวลาเปิด-ปิด",
"d": "เวลาเปิดดึงมาจาก Google ตรวจให้ตรงกับระบบเก่า แล้วกด Save",
"en": "Opening hours",
"ed": "Opening hours come from Google. Check them against the OLD system, then Save.",
"img": "amigo/create-store/v2/s15.jpg",
"at": 275
},
{
"n": 16,
"t": "ภาษี",
"d": "GST, ราคาเมนูรวมภาษี, ภาษีเมนู 10%, ภาษีค่าส่ง 0% แล้วกด Save",
"en": "Taxes",
"ed": "Taxes: GST, menu prices include tax, ten percent on menu items, and zero on the delivery fee. Save.",
"img": "amigo/create-store/v2/s16.jpg",
"at": 287
},
{
"n": 17,
"t": "Web address",
"d": "เลือก Use a free address พิมพ์ชื่อร้านคั่นด้วยขีด ดูว่าขึ้น Available แล้วกด Save",
"en": "Web address",
"ed": "Web address: use a free address. Type the restaurant name with hyphens, check it says Available, then Save.",
"img": "amigo/create-store/v2/s17.jpg",
"at": 300
},
{
"n": 18,
"t": "ตรวจเมนู",
"d": "เทียบหมวดและรายการอาหารกับเมนูในระบบเก่า",
"en": "Check the menu",
"ed": "Menu: check the categories and dishes against the menu in the OLD admin.",
"img": "amigo/create-store/v2/s18.jpg",
"at": 315
},
{
"n": 19,
"t": "นำเข้าเมนู",
"d": "ถ้าเมนูไม่ตรง ไปที่ Menu › Import เลือก GloriaFood วางลิงก์ Smart Menu Order จากระบบเก่า (Publishing › Smart links) แล้วกด Import",
"en": "Import the menu",
"ed": "If the menu is wrong, open Menu, then Import. Provider: GloriaFood. Paste the Smart Menu Order link from the OLD admin, Publishing, Smart links. Click Import.",
"img": "amigo/create-store/v2/s19.jpg",
"at": 335
},
{
"n": 20,
"t": "นำเข้าเมนูเสร็จ",
"d": "รอจนขึ้น Menu imported แล้วเปิด Manage menus",
"en": "Menu imported",
"ed": "Wait for Menu imported, then open Manage menus.",
"img": "amigo/create-store/v2/s20.jpg",
"at": 362
},
{
"n": 21,
"t": "ลบหมวดที่เกิน",
"d": "เทียบกับเมนูเก่า ลบหมวดที่ระบบเก่าไม่มี: กดไอคอนตั้งค่า › Delete › Confirm",
"en": "Delete extra categories",
"ed": "Compare with the OLD menu. Delete the categories that are not in the OLD menu: click the settings icon, Delete, then Confirm.",
"img": "amigo/create-store/v2/s21.jpg",
"at": 370
},
{
"n": 22,
"t": "Taking orders",
"d": "สแกน QR ด้วยแท็บเล็ต ตรวจ Staff login แล้วกด Send test order จากนั้นกด Continue",
"en": "Taking orders",
"ed": "Taking orders: scan the QR code with the tablet, check the staff login, and send a test order. Then Continue.",
"img": "amigo/create-store/v2/s22.jpg",
"at": 402
},
{
"n": 23,
"t": "ข้อมูลทางการ",
"d": "Official details and policy: ตรวจชื่อและที่อยู่ แก้ Terms & conditions ถ้าจำเป็น แล้ว Save",
"en": "Official details",
"ed": "Official details and policy: check the legal name and address. Edit the Terms and conditions if needed, and Save.",
"img": "amigo/create-store/v2/s23.jpg",
"at": 424
},
{
"n": 24,
"t": "เบอร์โทรและอีเมล",
"d": "copy เบอร์โทรและอีเมลร้านจากระบบเก่า (Restaurant basics) แล้วกด Save",
"en": "Phone and email",
"ed": "Copy the phone number and the store email from the OLD admin, Restaurant basics. Then Save.",
"img": "amigo/create-store/v2/s24.jpg",
"at": 446
},
{
"n": 25,
"t": "หาบัญชี Stripe",
"d": "Payments ต้องใช้บัญชี Stripe เปิด Stripe dashboard แล้วค้นชื่อร้านใน Connected accounts",
"en": "Find the Stripe account",
"ed": "Payments needs the Stripe account. Open the Stripe dashboard, and search the restaurant in Connected accounts.",
"img": "amigo/create-store/v2/s25.jpg",
"at": 465
},
{
"n": 26,
"t": "เทียบยอดล่าสุด",
"d": "เปิดบัญชี › Payments เทียบกับออเดอร์ล่าสุดในระบบเก่า (Reports › Orders) ต้องตรงกัน",
"en": "Check the latest payments",
"ed": "Open the account, then Payments. Compare with the latest orders in the OLD admin, Reports, Orders. They should match.",
"img": "amigo/create-store/v3/s26.jpg",
"at": 489
},
{
"n": 27,
"t": "เชื่อมบัญชี Stripe",
"d": "copy Account ID มาวางใน Payments กด Find account › Connect this account ตั้ง Tips 0% แล้ว Save",
"en": "Connect the Stripe account",
"ed": "Copy the account ID. Paste it in Payments, click Find account, then Connect this account. Tips zero percent. Save.",
"img": "amigo/create-store/v2/s27.jpg",
"at": 511
},
{
"n": 28,
"t": "Launch offers",
"d": "ดูโปรในระบบเก่า (Marketing tools) เปิดเฉพาะโปรที่ร้านมี แล้วกด Save",
"en": "Launch offers",
"ed": "Launch offers: check the promotions in the OLD admin, Marketing tools. Keep only the offers the store had, then Save.",
"img": "amigo/create-store/v2/s28.jpg",
"at": 533
},
{
"n": 29,
"t": "Loyalty program",
"d": "ถ้าระบบเก่าไม่มี ให้ปิด Loyalty program แล้วกด Save",
"en": "Loyalty program",
"ed": "Loyalty program: turn it off if the OLD store had none. Save.",
"img": "amigo/create-store/v2/s29.jpg",
"at": 555
},
{
"n": 30,
"t": "ยืนยันเมนู",
"d": "ตรวจเมนูอีกครั้ง แล้วกด The menu looks right",
"en": "The menu looks right",
"ed": "Check the menu again, then click The menu looks right.",
"img": "amigo/create-store/v2/s30.jpg",
"at": 566
},
{
"n": 31,
"t": "Go live",
"d": "อ่านสรุป แล้วกด Go live now ร้านเปิดแล้ว และเริ่มช่วงทดลองใช้ฟรี",
"en": "Go live",
"ed": "Go live: read the summary, and click Go live now. The store is live, and the free trial starts.",
"img": "amigo/create-store/v2/s31.jpg",
"at": 574
},
{
"n": 32,
"t": "You're live",
"d": "Dashboard ขึ้น You're live ต่อไปตรวจการตั้งค่าในเมนูซ้าย",
"en": "You're live",
"ed": "The dashboard shows You're live. Next, check the settings in the left menu.",
"img": "amigo/create-store/v2/s32.jpg",
"at": 588
},
{
"n": 33,
"t": "Tax & Currency",
"d": "My info › Tax & currency: GST, รวมในราคาเมนู, ภาษีค่าส่ง 0%",
"en": "Tax & Currency",
"ed": "My info, Tax and currency: check GST, included in menu prices, and delivery fee tax zero percent.",
"img": "amigo/create-store/v2/s33.jpg",
"at": 598
},
{
"n": 34,
"t": "Order Methods",
"d": "Order settings › Order Methods: ตรวจ Pickup และ Table ordering เปิด Table ordering เฉพาะร้านที่มี Dine-in",
"en": "Order Methods",
"ed": "Order settings, Order Methods: check Pickup and Table ordering. Turn on Table ordering only if the store has dine-in.",
"img": "amigo/create-store/v2/s34.jpg",
"at": 613
},
{
"n": 35,
"t": "อีเมล Missed order",
"d": "Missed orders: เพิ่มอีเมลร้านจากระบบเก่า (Notifications) แล้วกด Save",
"en": "Missed order emails",
"ed": "Missed orders: add the store email from the OLD admin, Notifications. Then Save.",
"img": "amigo/create-store/v2/s35.jpg",
"at": 633
},
{
"n": 36,
"t": "Payment methods",
"d": "ตั้งให้ตรงกับระบบเก่า ร้านนี้ไม่รับเงินสด จึงปิด Cash แล้วกด Confirm",
"en": "Payment methods",
"ed": "Payment methods: match the OLD system. Here the OLD store has no cash, so turn off cash payments and Confirm.",
"img": "amigo/create-store/v2/s36.jpg",
"at": 653
},
{
"n": 37,
"t": "Tips",
"d": "เปิด Allow tips เลือก 0% แล้ว Save",
"en": "Tips",
"ed": "Tips: allow tips, with zero percent pre-selected. Save.",
"img": "amigo/create-store/v2/s37.jpg",
"at": 672
},
{
"n": 38,
"t": "Service fee",
"d": "ดูค่าธรรมเนียมในระบบเก่า ถ้าไม่มี ให้เลือก No service fee แล้ว Save",
"en": "Service fee",
"ed": "Fees: check the service fees in the OLD admin. If there are none, choose No service fee, and Save.",
"img": "amigo/create-store/v2/s38.jpg",
"at": 678
},
{
"n": 39,
"t": "Staff credentials",
"d": "Username = อีเมลร้าน, Password = รหัสมาตรฐานของ LFY แล้วกด Save",
"en": "Staff credentials",
"ed": "Staff credentials: the username is the store email, and the password is the LFY default. Save.",
"img": "amigo/create-store/v3/s39.jpg",
"at": 697
},
{
"n": 40,
"t": "Terminal",
"d": "Time to accept 10 นาที, เสียงออเดอร์ใหม่ Repeat every 5 seconds, เปิด Keep alerting และ Hide revenue and tips",
"en": "Terminal",
"ed": "Terminal: time to accept an order, ten minutes. New order sound, repeat every five seconds. Keep alerting, and hide revenue and tips, on.",
"img": "amigo/create-store/v2/s40.jpg",
"at": 717
},
{
"n": 41,
"t": "Promo codes",
"d": "Marketing › Promo codes › Promo email sign up: ตั้งส่วนลดสมัครสมาชิกให้เหมือนระบบเก่า แล้วกด Save",
"en": "Promo codes",
"ed": "Marketing, Promo codes, Promo email sign up: set the sign-up discount like the OLD store, and Save.",
"img": "amigo/create-store/v2/s41.jpg",
"at": 741
},
{
"n": 42,
"t": "Launch เสร็จครบ",
"d": "Launch ขึ้นว่าเสร็จครบแล้ว กลับไปที่ Home แล้วไปสร้างเว็บไซต์",
"en": "Everything's done",
"ed": "Launch now shows everything's done. Go back to Home, and build the website.",
"img": "amigo/create-store/v2/s42.jpg",
"at": 767
},
{
"n": 43,
"t": "Website: Storefront",
"d": "สร้างเว็บไซต์: Website › Storefront เลือกประเภทร้าน ตรวจ District และพื้นที่ ใส่ 3 เมนูขายดี แล้วกด Generate ให้ระบบเขียนข้อความ",
"en": "Website: Storefront",
"ed": "Next, build the website. Go to Website, then Storefront. Pick the restaurant type, check the district and areas, and add the top three dishes. Use Generate to fill in the text.",
"img": "amigo/create-store/s34.jpg",
"at": 778
},
{
"n": 44,
"t": "ดูข้อมูลเพิ่มใน Admin",
"d": "ถ้าต้องการข้อมูลเพิ่ม กลับไปดูร้านเดิมใน Admin",
"en": "Check details in Admin",
"ed": "If you need more details, check the old store in Admin again.",
"img": "amigo/create-store/s35.jpg",
"at": 792
},
{
"n": 45,
"t": "ระบบสร้างเว็บไซต์ให้",
"d": "ระบบสร้างเว็บไซต์อัตโนมัติ ใช้เวลาประมาณ 1 นาที",
"en": "Website is generated",
"ed": "The website is created automatically. This takes about a minute.",
"img": "amigo/create-store/s36.jpg",
"at": 798
},
{
"n": 46,
"t": "แก้ Layout & Publish",
"d": "ใน Layout editor ลบส่วนที่ไม่ใช้ เช่น Pop-up promo code ที่ว่างอยู่ แล้วกด Publish website changes",
"en": "Edit layout & publish",
"ed": "In the layout editor, remove the sections you don't need, like the empty promo code pop-ups. Then click Publish website changes.",
"img": "amigo/create-store/s37.jpg",
"at": 808
},
{
"n": 47,
"t": "ดูตัวอย่างเว็บไซต์",
"d": "เปิดเว็บไซต์ดูหน้าตา",
"en": "Preview the website",
"ed": "Open the website to check how it looks.",
"img": "amigo/create-store/s38.jpg",
"at": 820
},
{
"n": 48,
"t": "สีธีม",
"d": "ไปที่ Theme › Colors ปรับสีให้เข้ากับแบรนด์ แล้ว Save",
"en": "Theme colours",
"ed": "In Theme, then Colors, change the colours to match the brand, and save.",
"img": "amigo/create-store/s39.jpg",
"at": 826
},
{
"n": 49,
"t": "อัปโหลดโลโก้เว็บ",
"d": "ที่ Logo กดอัปโหลดรูปโลโก้ เลือกรูป แล้ว Save",
"en": "Upload the logo",
"ed": "In Logo, click to upload the logo image. Select it, and save.",
"img": "amigo/create-store/s40.jpg",
"at": 840
},
{
"n": 50,
"t": "ตรวจครั้งสุดท้าย",
"d": "เปิดเว็บไซต์อีกครั้ง โลโก้ สี และรูปต้องขึ้นครบ เสร็จแล้ว ร้านใหม่พร้อมใช้งาน 🎉",
"en": "Final check",
"ed": "Open the website again. The logo, colours and photos now show up. That's it. The new store is ready!",
"img": "amigo/create-store/s41.jpg",
"at": 852
}
]
},
{
"id": "connect-domain",
"aud": "internal",
"page": "building",
"title": "How to Connect Domain",
"sub": "เชื่อมโดเมนของร้านกับเว็บไซต์ Food Amigo ผ่าน Cloudflare DNS (ตัวอย่าง: bowlandbasil.com.au)",
"video": "amigo/connect-domain/video-c1.mp4",
"mins": 2,
"sections": [
{
"t": "Food Amigo: ใส่โดเมน",
"from": 1,
"to": 3
},
{
"t": "Cloudflare: เพิ่ม DNS records",
"from": 4,
"to": 8
},
{
"t": "รอและตรวจผล",
"from": 9,
"to": 9
}
],
"steps": [
{
"n": 1,
"t": "เปิด Website › Storefront",
"d": "ใน Restaurant Portal เลือกร้าน แล้วไปที่ Website › Storefront",
"en": "Open Website › Storefront",
"ed": "In the Restaurant Portal, pick the store and open Website › Storefront.",
"img": "amigo/connect-domain/s01.jpg",
"at": 3
},
{
"n": 2,
"t": "เปิด Editor แล้วกด Domain",
"d": "กด Open editor ใต้รูปเว็บ แล้วกดปุ่ม Domain มุมขวาบน",
"en": "Open the editor, then Domain",
"ed": "Click Open editor, then the Domain button at the top right.",
"img": "amigo/connect-domain/s02.jpg",
"at": 8
},
{
"n": 3,
"t": "ใส่โดเมนแล้ว Save",
"d": "พิมพ์โดเมนของร้าน (ไม่ต้องใส่ www) แล้วกด Save ระบบจะขึ้น 2 records ที่ต้องไปใส่: A (Name @ · Value 216.150.1.1) และ CNAME (Name www · Value caf4f56b06d18a28.vercel-dns-016.com.) ขึ้น Invalid Configuration ตอนนี้เป็นปกติ",
"en": "Type the domain and Save",
"ed": "Type the domain without www and save. Two records appear to add at the DNS provider: an A record and a CNAME record.",
"img": "amigo/connect-domain/s03.jpg",
"at": 13
},
{
"n": 4,
"t": "Cloudflare › DNS › Add record",
"d": "เปิด Cloudflare เลือกโดเมนของร้าน › DNS › Records แล้วกด + Add record",
"en": "Cloudflare: Add record",
"ed": "Open Cloudflare, pick the domain, go to DNS › Records and click Add record.",
"img": "amigo/connect-domain/s04.jpg",
"at": 18
},
{
"n": 5,
"t": "ใส่ A record",
"d": "Type = A · Name = @ (หรือชื่อโดเมน) · IPv4 = ค่า A จาก Food Amigo (216.150.1.1) แล้วกด Save",
"en": "Add the A record",
"ed": "Type A, name @, IPv4 address = the A value from Food Amigo. Save.",
"img": "amigo/connect-domain/s05.jpg",
"at": 24
},
{
"n": 6,
"t": "ใส่ CNAME record",
"d": "กด Add record อีกครั้ง · Type = CNAME · Name = www · Target = ค่า CNAME จาก Food Amigo (คัดลอกทั้งบรรทัด) แล้วกด Save",
"en": "Add the CNAME record",
"ed": "Add another record: type CNAME, name www, target = the CNAME value from Food Amigo. Save.",
"img": "amigo/connect-domain/s06.jpg",
"at": 32
},
{
"n": 7,
"t": "ตรวจรายการ แล้วกด Refresh",
"d": "ใน Cloudflare ต้องเห็นทั้ง A และ CNAME กลับมาที่ Food Amigo กด Refresh ทั้ง 2 ช่อง",
"en": "Check, then Refresh",
"ed": "Both records now show in Cloudflare. Back in Food Amigo, click Refresh on both.",
"img": "amigo/connect-domain/s07.jpg",
"at": 55
},
{
"n": 8,
"t": "ตั้ง Proxy status",
"d": "กด Edit ทีละ record (ทั้ง A และ CNAME) เปลี่ยน Proxy status เป็น Proxied (เมฆสีส้ม) แล้ว Save · ต้องเป็น Proxied ทั้ง 2 record",
"en": "Set the proxy status",
"ed": "Edit each record, set Proxy status to Proxied, and save.",
"img": "amigo/connect-domain/s08.jpg",
"at": 65
},
{
"n": 9,
"t": "รอ DNS แล้วตรวจอีกครั้ง",
"d": "ถ้า Cloudflare ขึ้นว่าโดเมน pending ต้องเปลี่ยน Name Servers ที่ผู้ให้บริการโดเมนเดิมให้ชี้มาที่ Cloudflare ก่อน (เก็บ NS เดิมไว้ที่ Tools › DNS เก่าของร้าน) DNS ใช้เวลาได้ถึง 24 ชม. แล้วกลับมากด Refresh จนขึ้น Valid",
"en": "Wait, then check again",
"ed": "If Cloudflare says pending, change the name servers at the registrar first. DNS can take up to 24 hours; click Refresh later.",
"img": "amigo/connect-domain/s09.jpg",
"at": 95
}
]
},
{
"id": "own-delivery",
"aud": "internal",
"also": ["building"],
"title": "How to Setup Own Delivery",
"sub": "เปิด Delivery ของร้านเอง และตั้งเขตส่ง ค่าส่ง ยอดขั้นต่ำ (ตัวอย่าง: Thai Kasinee)",
"video": "amigo/own-delivery/video-c1.mp4",
"mins": 1,
"sections": [
{
"t": "เปิด Delivery",
"from": 1,
"to": 2
},
{
"t": "ตั้งเขตส่ง (Delivery zones)",
"from": 3,
"to": 9
}
],
"steps": [
{
"n": 1,
"t": "ไปที่ Order Methods",
"d": "ใน Restaurant Portal เลือกร้าน แล้วไปที่ Order settings › Order Methods",
"en": "Open Order Methods",
"ed": "In the Restaurant Portal, open Order settings › Order Methods.",
"img": "amigo/own-delivery/s01.jpg",
"at": 3
},
{
"n": 2,
"t": "แท็บ Delivery: เปิดใช้และตั้งเวลา",
"d": "เปิด 3 สวิตช์: Delivery visible, Delivery, Delivery live แล้ว Save · ที่ Delivery Info ตั้ง Delivery time (เช่น 45 นาที) และเวลาสั่งได้ครั้งสุดท้ายก่อนปิดร้าน (เช่น 30 min) แล้ว Save",
"en": "Delivery tab: switch on and set times",
"ed": "Turn on Delivery visible, Delivery and Delivery live, then save. Set the delivery time and the last order time before closing, then save.",
"img": "amigo/own-delivery/s02.jpg",
"at": 7
},
{
"n": 3,
"t": "สร้างเขตส่งแรก (วงกลม)",
"d": "เลื่อนลงไปที่ Delivery zones เปิดเขตแรก เลือก Circle แล้วตั้งชื่อ เช่น 0-3 km",
"en": "First zone: Circle",
"ed": "Scroll to Delivery zones, open the first zone, choose Circle and give it a name such as 0-3 km.",
"img": "amigo/own-delivery/s03.jpg",
"at": 12
},
{
"n": 4,
"t": "ใส่ค่าส่งและยอดขั้นต่ำ",
"d": "ใส่ Delivery fee (เช่น AUD 5) และ Minimum order amount (เช่น AUD 50) · ถ้าต้องการกำหนดยอดสูงสุด กด Add max order amount",
"en": "Fee and minimum order",
"ed": "Enter the delivery fee and the minimum order amount.",
"img": "amigo/own-delivery/s04.jpg",
"at": 23
},
{
"n": 5,
"t": "ลากวงกลมให้ได้ระยะ แล้ว Save",
"d": "ลากขอบวงกลมบนแผนที่ให้ได้ระยะที่ร้านส่ง (เช่น 3.1 km) แล้วกด Save · มุมขวาบนจะขึ้น Successfully saved",
"en": "Drag the radius, then save",
"ed": "Drag the circle on the map to the right radius, then save.",
"img": "amigo/own-delivery/s05.jpg",
"at": 32
},
{
"n": 6,
"t": "เพิ่มเขตที่ 2",
"d": "กด Add new zone แล้วเลือก Polygon (วาดเอง) หรือ Zip code (ใส่รหัสไปรษณีย์)",
"en": "Add another zone",
"ed": "Click Add new zone and choose Polygon or Zip code.",
"img": "amigo/own-delivery/s06.jpg",
"at": 41.5
},
{
"n": 7,
"t": "วาดพื้นที่บนแผนที่",
"d": "คลิกเป็นจุดๆ บนแผนที่รอบพื้นที่ที่ต้องการส่ง จนครบรูป",
"en": "Draw the area",
"ed": "Click points on the map around the delivery area.",
"img": "amigo/own-delivery/s07.jpg",
"at": 50
},
{
"n": 8,
"t": "ตั้งชื่อ ค่าส่ง ยอดขั้นต่ำ แล้ว Save",
"d": "ใส่ชื่อเขต Delivery fee และ Minimum order amount ของเขตนี้ แล้วกด Save",
"en": "Name, fee, minimum, save",
"ed": "Set the zone name, delivery fee and minimum order amount, then save.",
"img": "amigo/own-delivery/s08.jpg",
"at": 61
},
{
"n": 9,
"t": "ตรวจแผนที่",
"d": "ทุกเขตต้องขึ้นบนแผนที่ตามสีของเขตนั้น · ตรวจค่าส่งและยอดขั้นต่ำให้ตรงกับร้านเดิม",
"en": "Check the map",
"ed": "Every zone shows on the map in its colour. Check the fees match the old system.",
"img": "amigo/own-delivery/s09.jpg",
"at": 69
}
]
},
{
"id": "busy-mode",
"aud": "customer",
"title": "How to Set Busy Mode",
"sub": "ร้านยุ่ง ออเดอร์เยอะ → เพิ่มเวลาเตรียมอาหารชั่วคราว ลูกค้าเห็นเวลารับ/ส่งที่นานขึ้น · มีเสียงบรรยาย (ตัวอย่าง: Siam Orchid)",
"video": "amigo/busy-mode/video-c1.mp4",
"yt": "https://youtu.be/At-QTUUo5Y0",
"mins": 1,
"sections": [
{
"t": "เข้า Orders Portal",
"from": 1,
"to": 1
},
{
"t": "เปิด Busy mode",
"from": 2,
"to": 4
}
],
"steps": [
{
"n": 1,
"t": "Login เข้า Orders Portal",
"d": "เปิด orders.orders-portal.com/login?partner=local-for-you · ใส่ Username (อีเมลร้าน) + Password · กด Login · ถ้ายังไม่มีรหัส ตั้งได้ที่ Restaurant Portal › Order settings › Staff credentials แล้วกด Save",
"en": "Log in to the Orders Portal",
"ed": "Open orders.orders-portal.com/login?partner=local-for-you and log in with the store username (email) and password. The password is set in the Restaurant Portal › Order settings › Staff credentials.",
"img": "amigo/busy-mode/s01.jpg",
"at": 5.3
},
{
"n": 2,
"t": "เปิดเมนู › Busy mode",
"d": "กด ☰ มุมซ้ายบน แล้วเลือก Busy mode",
"en": "Menu › Busy mode",
"ed": "Tap ☰ (top left) and choose Busy mode.",
"img": "amigo/busy-mode/s02.jpg",
"at": 19.5
},
{
"n": 3,
"t": "เปิด Busy mode + เลือกเวลาที่เพิ่ม · Save",
"d": "เปิดสวิตช์ Busy mode · เลือกเวลาที่จะบวกเพิ่มจากเวลาเตรียมปกติ (10 นาที – 1 ชั่วโมง) · กด Save",
"en": "Turn ON · choose extra time · Save",
"ed": "Switch Busy mode ON, choose how much time to add to the normal preparation time (10 min – 1 hour) and press Save.",
"img": "amigo/busy-mode/s03.jpg",
"at": 24.7
},
{
"n": 4,
"t": "ตรวจว่าเปิดแล้ว",
"d": "ขึ้น Changes saved successfully และเมนูแสดง Busy mode (+20 min) · หายยุ่งแล้วกลับมาปิดสวิตช์ที่เดิม แล้วกด Save",
"en": "Check it is on",
"ed": "You see Changes saved successfully and the menu shows Busy mode (+20 min). When the rush is over, switch it OFF the same way and Save.",
"img": "amigo/busy-mode/s04.jpg",
"at": 34.6
}
]
},
{
"id": "restaurant-backend",
"aud": "customer",
"title": "How to Use Your Restaurant Admin (Backend)",
"sub": "สำหรับส่งร้าน · พาดูหลังบ้านทั้งหมด: ยอดขาย · รายงาน · เมนู · โปรโมชัน · เวลาเปิด-ปิด · การจ่ายเงิน · แก้เว็บไซต์",
"video": "amigo/restaurant-backend/video-c1.mp4",
"yt": "https://youtu.be/5YYYEe7JJ8s",
"mins": 3,
"sections": [
{
"t": "ยอดขาย & รายงาน",
"from": 1,
"to": 5
},
{
"t": "เมนู & โปรโมชัน",
"from": 6,
"to": 9
},
{
"t": "เวลาเปิด-ปิด & การตั้งค่า",
"from": 10,
"to": 12
},
{
"t": "เว็บไซต์",
"from": 13,
"to": 16
}
],
"steps": [
{
"n": 1,
"t": "หน้า Dashboard",
"d": "ดูยอดขาย เงินที่จะได้รับ ทิป และออเดอร์ได้ในหน้าเดียว · ใช้เมนูซ้ายมือเพื่อไปหน้าต่าง ๆ",
"en": "Your dashboard",
"ed": "This is your restaurant dashboard. At a glance you can see your sales, payouts, tips and orders. Use the menu on the left to open each page.",
"img": "amigo/restaurant-backend/s01.jpg",
"at": 12.9
},
{
"n": 2,
"t": "Sales › Orders",
"d": "ดูทุกออเดอร์: เวลา สถานะ ยอด ลูกค้า สถานะการจ่ายเงิน · กด ⋮ ที่ออเดอร์เพื่อดูรายละเอียด / Track order",
"en": "Sales › Orders",
"ed": "Under Sales, open Orders. Every order is listed with its time, status, total, customer and payment status. Click the three dots on an order to see the details or track it.",
"img": "amigo/restaurant-backend/s02.jpg",
"at": 22.0
},
{
"n": 3,
"t": "Sales › Top items",
"d": "ดูเมนูขายดี เลือกช่วงเวลาได้ เช่น Today, Last 30 days",
"en": "Sales › Top items",
"ed": "Top Items shows your best-selling dishes. Choose a period, such as Today or Last 30 days.",
"img": "amigo/restaurant-backend/s03.jpg",
"at": 33.7
},
{
"n": 4,
"t": "Reports › Sales summary",
"d": "สรุปยอด: จำนวนออเดอร์ Net sales ทิป และยอดรวมที่ร้านจะได้รับ · เลือกช่วงวันที่ได้",
"en": "Reports › Sales summary",
"ed": "Under Reports, open Sales Summary. It shows your orders, net sales, tips and the total owed to you. Pick any date range here.",
"img": "amigo/restaurant-backend/s04.jpg",
"at": 40.2
},
{
"n": 5,
"t": "Export CSV",
"d": "กด Export CSV เพื่อดาวน์โหลดสรุปยอดเก็บไว้",
"en": "Export your report",
"ed": "Click Export CSV to download the summary for your records.",
"img": "amigo/restaurant-backend/s05.jpg",
"at": 49.6
},
{
"n": 6,
"t": "Menu › Manage menus",
"d": "ดูหมวดและเมนูทั้งหมดพร้อมราคา · ใช้สวิตช์ข้างเมนูเพื่อแสดง / ซ่อน / ตั้งเป็นหมด",
"en": "Menu › Manage menus",
"ed": "Under Menu, open Manage menus to see all your categories and dishes, with their prices. Use the switches next to a dish to show it, hide it, or mark it as sold out.",
"img": "amigo/restaurant-backend/s06.jpg",
"at": 56.6
},
{
"n": 7,
"t": "แก้ไขเมนู / เพิ่มเมนู",
"d": "กดที่เมนูเพื่อแก้ชื่อ คำอธิบาย ราคา รูป แล้วกด Save · กด Add product เพื่อเพิ่มเมนูใหม่",
"en": "Edit a dish",
"ed": "Click a dish to change its name, description, price or photo, then press Save. Use Add product to create a new dish.",
"img": "amigo/restaurant-backend/s07.jpg",
"at": 71.6
},
{
"n": 8,
"t": "Menu › Smart pricing",
"d": "ตั้งราคาตามช่องทางสั่ง · กด Add rule เลือก Order method (เช่น Pickup) ใส่ % หรือจำนวนเงิน แล้ว Save",
"en": "Menu › Smart pricing",
"ed": "Smart pricing changes prices by order type. Click Add rule, choose the order method, for example pickup, then set a percentage or a fixed amount, and save.",
"img": "amigo/restaurant-backend/s08.jpg",
"at": 81.9
},
{
"n": 9,
"t": "Menu › Offers",
"d": "สร้างโปรโมชัน: ลด % · ลดเป็นเงิน · ของแถม · ซื้อ 1 แถม 1 · ส่งฟรี · กด Add เลือกเมนูที่ร่วม แล้วกด Next",
"en": "Menu › Offers",
"ed": "In Offers you can create deals: percentage off, amount off, a free item, buy one get one, or free delivery. Click Add, choose the qualifying items, then press Next to finish the offer.",
"img": "amigo/restaurant-backend/s09.jpg",
"at": 98.9
},
{
"n": 10,
"t": "Opening hours & Location",
"d": "ดูเวลาเปิด-ปิด (แยกเวลา Delivery ได้) · ปิดร้านช่วงวันหยุด: Close Availability → เลือกวัน ใส่เหตุผล → Save · ลบได้ใน Schedule exceptions",
"en": "Opening hours",
"ed": "Opening hours and Location shows your trading hours, and separate delivery hours if you need them. Closing for a holiday? Click Close Availability, choose the dates, add a reason and save. It appears under Schedule exceptions, and you can delete it at any time.",
"img": "amigo/restaurant-backend/s10.jpg",
"at": 119.4
},
{
"n": 11,
"t": "Order settings",
"d": "Order methods, Missed orders, Payment methods, Tips, Receipt ฯลฯ",
"en": "Order settings",
"ed": "Order settings holds your order methods, missed orders, payment methods, tips, receipts and more.",
"img": "amigo/restaurant-backend/s11.jpg",
"at": 148.1
},
{
"n": 12,
"t": "Order settings › Payment methods",
"d": "เลือกว่าแต่ละช่องทางรับจ่ายออนไลน์ เงินสด หรือทั้งสองแบบ · บันทึกทันที",
"en": "Payment methods",
"ed": "In Payment methods, choose whether each order type takes online payment, cash, or both. Changes are saved straight away.",
"img": "amigo/restaurant-backend/s12.jpg",
"at": 154.3
},
{
"n": 13,
"t": "Website › Storefront",
"d": "กดไอคอนลูกโลก → Storefront → Open editor",
"en": "Website › Storefront",
"ed": "To edit your website, click the globe icon, open Storefront, and press Open editor.",
"img": "amigo/restaurant-backend/s13.jpg",
"at": 164.3
},
{
"n": 14,
"t": "Website editor",
"d": "ซ้าย = หน้าเว็บ · ขวา = ส่วนต่าง ๆ ของหน้า · ✏️ แก้ไข · สวิตช์ = แสดง / ซ่อน",
"en": "Website editor",
"ed": "The editor lists your pages on the left and each page's sections on the right. Use the pencil to edit a section, and the switch to show or hide it.",
"img": "amigo/restaurant-backend/s14.jpg",
"at": 170.8
},
{
"n": 15,
"t": "Theme & Publish",
"d": "Theme: เปลี่ยน Template สี Style ฟอนต์ ปุ่ม · เสร็จแล้วกด Publish Website changes ให้ขึ้นเว็บจริง",
"en": "Theme & publish",
"ed": "Under Theme you can change the template, colours, style, fonts and buttons. When you are happy, click Publish Website changes to make them live.",
"img": "amigo/restaurant-backend/s15.jpg",
"at": 182.8
},
{
"n": 16,
"t": "ดูทุก Section",
"d": "เลื่อนลงดูทุกส่วน เช่น Gallery / About us · กด Admin Dashboard เพื่อกลับ",
"en": "Your sections",
"ed": "Scroll down to see every section, like your gallery and about us text. Click Admin Dashboard at any time to go back. That's it!",
"img": "amigo/restaurant-backend/s16.jpg",
"at": 191.9
}
]
},
{
"id": "first-dashboard",
"aud": "internal",
"title": "FIRST Delivery Dashboard: Tracking · Order info · Refund",
"sub": "ภายใน · dispatch.firstdelivery.com · ทุกหน้าที่เปิดจริง: ร้าน, ออเดอร์, Tracking, Reorder/Reassign/Refund, Proof, Settings",
"video": "amigo/first-dashboard/video2.mp4",
"mins": 6,
"sections": [
{
"t": "เปิด FIRST & ร้าน",
"from": 1,
"to": 4
},
{
"t": "ออเดอร์ & Tracking",
"from": 5,
"to": 10
},
{
"t": "Refund & การจัดการออเดอร์",
"from": 11,
"to": 14
},
{
"t": "หมวดอื่นใน FIRST",
"from": 15,
"to": 24
},
{
"t": "Settings & ช่วยเหลือ",
"from": 25,
"to": 35
}
],
"steps": [
{
"n": 1,
"t": "เปิด FIRST Dispatch",
"d": "เปิดจาก bookmark FIRST Delivery หรือปุ่ม FIRST Dispatch ใน Tools / แท็บ FIRST Delivery ใน Food Amigo",
"en": "Open FIRST",
"ed": "We start in FIRST Dispatch, on a shop's order list. To open the dashboard, use the FIRST Delivery bookmark, or the FIRST Dispatch button in Tools, or in the Food Amigo FIRST Delivery tab.",
"img": "amigo/first-dashboard/v2-s01.jpg",
"at": 2.5
},
{
"n": 2,
"t": "หน้า Merchants",
"d": "รายชื่อร้านที่เชื่อมกับ FIRST · สลับ operator USA / AUS ได้ที่ด้านบน · กดชื่อร้านเพื่อเปิด",
"en": "Merchants",
"ed": "FIRST opens on the Merchants page. At the top you can switch operator, Local4You USA or Local4You AUS. Pick the country you need. Each row is a shop, with territory, phone, created date, last order and address. Click a shop to open it.",
"img": "amigo/first-dashboard/v2-s02.jpg",
"at": 13.8
},
{
"n": 3,
"t": "ข้อมูลร้าน (Info)",
"d": "ชื่อร้าน เบอร์ ที่อยู่ และอีเมลล็อกอิน merchant app",
"en": "Shop info",
"ed": "The Info tab shows the shop's name, phone, address and merchant app login email.",
"img": "amigo/first-dashboard/v2-s03.jpg",
"at": 30.0
},
{
"n": 4,
"t": "ออเดอร์ทั้งหมด (Orders)",
"d": "เวลารับ/ส่ง เลขออเดอร์ DSP fee ทิป ยอดรวม fleet/คนขับ ลูกค้า สถานะ · เลื่อนลงดูออเดอร์เก่า",
"en": "Orders",
"ed": "The Orders tab lists every delivery: pickup and drop-off times, order number, DSP fee, tip and total, the fleet and driver, the customer, and the status. Scroll down for older orders.",
"img": "amigo/first-dashboard/v2-s04.jpg",
"at": 35.3
},
{
"n": 5,
"t": "ข้อมูลออเดอร์ (Order Info)",
"d": "กดออเดอร์ → แผงขวา: ร้าน+เบอร์, order source, External ID (ชี้เพื่อ copy), คนขับ+fleet และเบอร์ติดต่อ",
"en": "Order info",
"ed": "Click an order to open its details on the right. Order Info starts with the merchant and its phone, the order source and the external ID. Hover the ID to copy it. Next is the driver and their fleet, Grubhub here, with the phone numbers for the driver and the diner.",
"img": "amigo/first-dashboard/v2-s05.jpg",
"at": 47.4
},
{
"n": 6,
"t": "Tracking สถานะคนขับ",
"d": "ลูกค้า + คำแนะนำการส่ง · timeline: requested → auto-route → assigned → arrived at merchant → picked up → arrived at drop → dropped off · ลากแถบเพื่อขยายแผนที่",
"en": "Tracking",
"ed": "Then the customer and the delivery instructions. On the right, the timeline tracks every step: requested, auto-route, assigned, arrived at merchant, picked up, arrived at drop, and dropped off. Drag the bar to make the map bigger and see the route.",
"img": "amigo/first-dashboard/v2-s06.jpg",
"at": 63.2
},
{
"n": 7,
"t": "เวลา (Timing)",
"d": "เวลาสั่ง/รับ/ส่ง, Tracker ETA และ fleet quote",
"en": "Timing",
"ed": "Timing shows the requested, pickup and delivery times, the tracker ETA, and the fleet quote.",
"img": "amigo/first-dashboard/v2-s07.jpg",
"at": 78.0
},
{
"n": 8,
"t": "รายการอาหาร (Contents)",
"d": "รายการในออเดอร์ พร้อมตัวเลือกและราคา",
"en": "Contents",
"ed": "Contents lists the items in the order, with options and prices.",
"img": "amigo/first-dashboard/v2-s08.jpg",
"at": 83.5
},
{
"n": 9,
"t": "ค่าใช้จ่าย (Payment)",
"d": "billable merchant fee, subtotal, tax, ค่าส่ง, ทิป, ยอดรวม",
"en": "Payment",
"ed": "Payment shows the billable merchant fee, subtotal, tax, delivery fee, tip and total.",
"img": "amigo/first-dashboard/v2-s09.jpg",
"at": 87.6
},
{
"n": 10,
"t": "รูปยืนยันการส่ง",
"d": "กดรูป Proof image เพื่อดูรูปที่คนขับถ่ายตอนส่ง",
"en": "Proof photo",
"ed": "Click the proof image to see the photo the driver took at drop-off.",
"img": "amigo/first-dashboard/v2-s10.jpg",
"at": 92.9
},
{
"n": 11,
"t": "ไอคอนด้านบนออเดอร์",
"d": "ซ้าย→ขวา: Reorder (สั่งซ้ำ), Reassign (เปลี่ยนคนขับ/fleet)",
"en": "Order actions",
"ed": "Now the action icons at the top of the order, from left to right. The first one is Reorder. The second is Reassign, to give the order to another driver or fleet.",
"img": "amigo/first-dashboard/v2-s11.jpg",
"at": 96.9
},
{
"n": 12,
"t": "Refund (ไอคอน $)",
"d": "กดไอคอน $ เพื่อ Refund ค่าส่ง",
"en": "Refund",
"ed": "The dollar icon is Refund. Use it to refund the delivery.",
"img": "amigo/first-dashboard/v2-s12.jpg",
"at": 107.1
},
{
"n": 13,
"t": "เมนู ⋯ เพิ่มเติม",
"d": "Change status (ตั้งสถานะเอง), Cancel, Report issue (แจ้งปัญหาให้ FIRST), Mark ready, Reassign fleet, Refresh fleet status, Tracker links, Copy order ID",
"en": "More actions",
"ed": "The three dots open more actions: Change status, Cancel, Report issue, Mark ready, and Reassign fleet. Report issue tells FIRST about a problem with this delivery. Refresh fleet status pulls the latest update from the fleet. Below are the FIRST and fleet tracker links, and Copy order ID. Change status sets the step by hand, for example picked up, or dropped off.",
"img": "amigo/first-dashboard/v2-s13.jpg",
"at": 111.1
},
{
"n": 14,
"t": "แท็บอื่นของร้าน",
"d": "Invoices · Banned drivers (แบนคนขับ) · Integrations (การเชื่อมต่อ partner/fleet)",
"en": "Shop tabs",
"ed": "Close the order to go back to the shop. Invoices shows this shop's invoices. There are none yet. Banned drivers lists drivers this shop doesn't want. You can ban a runner here. Integrations shows the partner and fleet connections for this shop.",
"img": "amigo/first-dashboard/v2-s14.jpg",
"at": 134.2
},
{
"n": 15,
"t": "เมนูซ้ายบน",
"d": "กด ☰ เพื่อสลับหมวด",
"en": "Menu",
"ed": "Open the menu at the top left to move between sections.",
"img": "amigo/first-dashboard/v2-s15.jpg",
"at": 148.6
},
{
"n": 16,
"t": "Dispatch board",
"d": "ออเดอร์สด: Scheduled, Pending merchant, Pending dispatch, Pending external driver พร้อมแผนที่",
"en": "Dispatch",
"ed": "Dispatch is the live board: scheduled, pending merchant, pending dispatch, and pending external driver, with a map.",
"img": "amigo/first-dashboard/v2-s16.jpg",
"at": 152.1
},
{
"n": 17,
"t": "Metrics",
"d": "Global / Territory / Operator metrics · Merchants: ผลงานร้าน · Customers: ยอดเฉลี่ย, LTV, ลูกค้าใหม่, ลูกค้าประจำ",
"en": "Metrics",
"ed": "Metrics has global, territory and operator metrics. The Merchants tab shows merchant performance and deliveries per merchant. The Customers tab shows average order value, lifetime value per customer, new customers per month, top customers, and every delivery by customer.",
"img": "amigo/first-dashboard/v2-s17.jpg",
"at": 159.2
},
{
"n": 18,
"t": "Blocks",
"d": "วางกะคนขับรายวัน",
"en": "Blocks",
"ed": "Blocks plans driver shifts, day by day.",
"img": "amigo/first-dashboard/v2-s18.jpg",
"at": 176.5
},
{
"n": 19,
"t": "Fleet",
"d": "คนขับของเราเอง (ตอนนี้ไม่มี เพราะใช้ external fleets)",
"en": "Fleet",
"ed": "Fleet lists your own drivers. There are none, because we use external fleets.",
"img": "amigo/first-dashboard/v2-s19.jpg",
"at": 179.1
},
{
"n": 20,
"t": "หน้า Merchants",
"d": "รายชื่อร้านที่เชื่อมกับ FIRST · สลับ operator USA / AUS ได้ที่ด้านบน · กดชื่อร้านเพื่อเปิด",
"en": "Merchants",
"ed": "Merchants takes you back to the shop list.",
"img": "amigo/first-dashboard/v2-s20.jpg",
"at": 183.7
},
{
"n": 21,
"t": "Proof (ตรวจรูปส่งของ)",
"d": "Unviewed / Flagged / Approved · เปิดดูออเดอร์ ที่อยู่ ลูกค้า ทิป รูป แล้ว Approve หรือ Flag · โทรหาคนขับ/ร้าน/ลูกค้าได้",
"en": "Proof",
"ed": "Proof lists drop-off photos to review: unviewed, flagged, and approved. Click a row to see the order, address, customer, tip and the photo. Then approve it or flag it. You can also call the driver, the merchant or the customer. Here is the other order, with its proof photo.",
"img": "amigo/first-dashboard/v2-s21.jpg",
"at": 186.2
},
{
"n": 22,
"t": "Invoices",
"d": "ค้นบิลที่ FIRST เรียกเก็บด้วยเลข invoice และจ่าย invoice",
"en": "Invoices",
"ed": "Invoices: search what FIRST billed, by invoice number, and pay invoices.",
"img": "amigo/first-dashboard/v2-s22.jpg",
"at": 202.8
},
{
"n": 23,
"t": "DSP Refunds",
"d": "รายการขอคืนเงินจากผู้ให้บริการส่ง ยอดที่ขอ/ได้คืน และสถานะ",
"en": "DSP refunds",
"ed": "DSP Refunds lists refunds requested from the delivery partners, with the requested and refunded amounts and the status.",
"img": "amigo/first-dashboard/v2-s23.jpg",
"at": 207.3
},
{
"n": 24,
"t": "Alerts",
"d": "ปัญหาการส่ง เช่น คนขับมาช้า หรือ dispatch ไม่สำเร็จ",
"en": "Alerts",
"ed": "Alerts shows delivery problems, such as a driver running late or a failed dispatch.",
"img": "amigo/first-dashboard/v2-s24.jpg",
"at": 215.0
},
{
"n": 25,
"t": "Settings",
"d": "General · Diner Experience (หน้า tracking) · Diner SMS · Team · Driver Experience · Developers/API Keys · Partner Access · Fleets · Dispatch Strategies",
"en": "Settings",
"ed": "Settings. General holds the operator name, the owner email, driver app rules, and billing. Diner Experience sets the tracking page customers see: the logo, brand color, and what to show. Diner SMS sets the text updates sent to customers at each step. Team lists who can sign in to Dispatch. Driver Experience controls the driver payout screens. Developers, API Keys, holds the key Food Amigos uses to connect to FIRST. Partner Access lists other operators allowed to use our FIRST API. Fleets lists the delivery providers. Uber Direct is active, and DoorDash, Grubhub and others are managed centrally. Dispatch Strategies: the default strategy picks the cheapest provider.",
"img": "amigo/first-dashboard/v2-s25.jpg",
"at": 220.1
},
{
"n": 26,
"t": "ตั้งค่า Territory",
"d": "ชื่อ, เวลาเปิด, พื้นที่ให้บริการ, Audit Logs, Territory bounds, Retreat points, Order automation, In-flight changes",
"en": "Territory",
"ed": "Each territory, Eastern here, has a name, operating hours, and a service area on the map. Scroll down for driver and merchant settings. Audit Logs shows every change to this territory, who made it, and when. Back on Info: territory bounds, retreat points, and cohorts. Territory Bounds: draw the delivery area on the map. Order Automation moves orders along automatically after a set time. Operating Hours: always open, always closed, or set hours. Territory bounds again, and retreat points.",
"img": "amigo/first-dashboard/v2-s26.jpg",
"at": 264.4
},
{
"n": 27,
"t": "Auto-Dispatch",
"d": "ตั้งเป็น External Fleets → ทุกออเดอร์ใหม่ส่งไป fleet ภายนอกตามกลยุทธ์ถูกที่สุด",
"en": "Auto-dispatch",
"ed": "Auto-Dispatch is set to External Fleets, so every new order goes to the external fleets, using the cheapest strategy.",
"img": "amigo/first-dashboard/v2-s27.jpg",
"at": 296.6
},
{
"n": 28,
"t": "ตั้งค่า Territory",
"d": "ชื่อ, เวลาเปิด, พื้นที่ให้บริการ, Audit Logs, Territory bounds, Retreat points, Order automation, In-flight changes",
"en": "Territory",
"ed": "Order Automation, and In-flight changes, such as a zero-tip subsidy.",
"img": "amigo/first-dashboard/v2-s28.jpg",
"at": 303.9
},
{
"n": 29,
"t": "ตั้งค่าคนขับ",
"d": "Driver Experience, Delivery Task, Self-Assign, Driver Payments",
"en": "Drivers",
"ed": "Driver Experience sets driver rules, such as geolocation and the check-in time. Delivery Task sets what drivers see and which steps they can skip. Self-Assign lets drivers claim orders. Driver Payments sets tips and commission.",
"img": "amigo/first-dashboard/v2-s29.jpg",
"at": 308.5
},
{
"n": 30,
"t": "Merchant App",
"d": "ตั้ง delay และช่วงเวลาเตรียมอาหาร",
"en": "Merchant settings",
"ed": "Merchant App sets delays and fulfilment time windows.",
"img": "amigo/first-dashboard/v2-s30.jpg",
"at": 322.9
},
{
"n": 31,
"t": "Merchant Billing",
"d": "ค่าส่งที่เก็บจากร้าน ($5.99)",
"en": "Merchant billing",
"ed": "Merchant Billing sets the delivery fee charged to the shop: five ninety-nine.",
"img": "amigo/first-dashboard/v2-s31.jpg",
"at": 326.1
},
{
"n": 32,
"t": "Global",
"d": "ดูทั้ง 2 operator (USA / AUS) และสถานะการตั้งค่า",
"en": "Global",
"ed": "Global shows both operators, Local4You USA and AUS, with their setup status.",
"img": "amigo/first-dashboard/v2-s32.jpg",
"at": 330.8
},
{
"n": 33,
"t": "หน้า Merchants",
"d": "รายชื่อร้านที่เชื่อมกับ FIRST · สลับ operator USA / AUS ได้ที่ด้านบน · กดชื่อร้านเพื่อเปิด",
"en": "Merchants",
"ed": "Back on Merchants.",
"img": "amigo/first-dashboard/v2-s33.jpg",
"at": 336.6
},
{
"n": 34,
"t": "Setup checklist",
"d": "สิ่งที่ตั้งค่าแล้ว/ยังไม่ได้ทำของ operator",
"en": "Setup checklist",
"ed": "The setup checklist shows what's done for this operator.",
"img": "amigo/first-dashboard/v2-s34.jpg",
"at": 338.1
},
{
"n": 35,
"t": "ต้องการความช่วยเหลือ",
"d": "กด Tracker Support มุมขวาล่าง เพื่อแชทกับทีม FIRST",
"en": "Help",
"ed": "Need help? Click Tracker Support at the bottom right to chat with the FIRST team.",
"img": "amigo/first-dashboard/v2-s35.jpg",
"at": 341.5
}
]
},
{
"id": "dinein-qr",
"aud": "internal",
"also": ["building"],
"title": "How to create Dine-in QR Code",
"sub": "ภายใน · Order Methods → Table ordering: เปิดสวิตช์, เพิ่มโต๊ะ, ได้ลิงก์ + QR code ต่อโต๊ะ, ทดสอบลิงก์ และลบโต๊ะ · ต่อด้วย Table QR links → CSV สำหรับส่ง IT",
"video": "amigo/dinein-qr-v2/video.mp4",
"mins": 3,
"sections": [
{
"t": "How to create Dine-in QR Code",
"from": 1,
"to": 10
},
{
"t": "Table QR links → CSV (ส่ง IT)",
"from": 11,
"to": 17
}
],
"steps": [
{
"n": 1,
"t": "เปิด Order Methods",
"d": "Order settings → Order Methods",
"en": "Order Methods",
"ed": "In the restaurant portal, open Order settings, then Order Methods. Order Methods opens on the Delivery tab.",
"img": "amigo/dinein-qr/s01.jpg",
"at": 2.5
},
{
"n": 2,
"t": "เปิด/ปิด Table ordering",
"d": "แท็บ Table ordering → เปิด Table ordering visible + Table ordering → Save → Confirm · ต้องเพิ่มโต๊ะก่อนลูกค้าถึงสั่งได้",
"en": "Table ordering",
"ed": "Go to Table ordering. Both switches are off. Turn on Table ordering visible, and Table ordering. Press Save, then Confirm. It's saved, but guests still can't order at a table until you add one.",
"img": "amigo/dinein-qr/s02.jpg",
"at": 9.3
},
{
"n": 3,
"t": "เพิ่มโต๊ะ",
"d": "พิมพ์ชื่อโต๊ะ → Add table · แต่ละโต๊ะมีลิงก์ + QR code, ปุ่ม On, Copy link, Download QR code, แก้ไข, ลบ",
"en": "Add tables",
"ed": "Type the table name, 1, and press Add table. Each table gets its own link and QR code. Add tables 2 and 3 the same way. Each table has an On switch, Copy link, Download QR code, edit, and delete.",
"img": "amigo/dinein-qr/s03.jpg",
"at": 21.6
},
{
"n": 4,
"t": "ทดสอบลิงก์โต๊ะ",
"d": "เปิดลิงก์โต๊ะในแท็บใหม่ · ร้านที่ยังไม่เปิดจะขึ้น \"isn't open yet\" · ร้านที่พร้อมจะขึ้น Table ordering · Table 1 → ใส่อาหารลงตะกร้าได้",
"en": "Test a table link",
"ed": "To test, copy a table link and open it in a new tab. This store isn't open yet, so the page says it isn't open.",
"img": "amigo/dinein-qr/s04.jpg",
"at": 35.4
},
{
"n": 5,
"t": "สลับร้าน",
"d": "เลือกร้านที่ต้องการจาก dropdown ด้านบน",
"en": "Switch store",
"ed": "Back in the portal, switch to the store you're working on, here Siam Orchid.",
"img": "amigo/dinein-qr/s05.jpg",
"at": 42.6
},
{
"n": 6,
"t": "เปิด/ปิด Table ordering",
"d": "แท็บ Table ordering → เปิด Table ordering visible + Table ordering → Save → Confirm · ต้องเพิ่มโต๊ะก่อนลูกค้าถึงสั่งได้",
"en": "Table ordering",
"ed": "Siam Orchid's table ordering is off too. Turn both switches on. Save, and Confirm.",
"img": "amigo/dinein-qr/s06.jpg",
"at": 46.9
},
{
"n": 7,
"t": "เพิ่มโต๊ะ",
"d": "พิมพ์ชื่อโต๊ะ → Add table · แต่ละโต๊ะมีลิงก์ + QR code, ปุ่ม On, Copy link, Download QR code, แก้ไข, ลบ",
"en": "Add tables",
"ed": "Add tables 1, 2, and 3.",
"img": "amigo/dinein-qr/s07.jpg",
"at": 53.1
},
{
"n": 8,
"t": "ทดสอบลิงก์โต๊ะ",
"d": "เปิดลิงก์โต๊ะในแท็บใหม่ · ร้านที่ยังไม่เปิดจะขึ้น \"isn't open yet\" · ร้านที่พร้อมจะขึ้น Table ordering · Table 1 → ใส่อาหารลงตะกร้าได้",
"en": "Test a table link",
"ed": "Open table 1's link in a new tab. The menu shows Table ordering, Table 1, at the top. The store is closed right now, so guests can order from opening time. Add a dish, choose the options, and press Add to cart. The cart shows Table ordering, Table 1, served in about ten minutes, with the items and the total.",
"img": "amigo/dinein-qr/s08.jpg",
"at": 56.3
},
{
"n": 9,
"t": "ลบโต๊ะทดสอบ",
"d": "กดถังขยะ → Delete table (QR ที่พิมพ์แล้วจะใช้ไม่ได้)",
"en": "Delete tables",
"ed": "Back in Order Methods, the three tables are listed. To remove a table, press the bin, then Delete table. Its printed QR code stops working. We delete all three test tables.",
"img": "amigo/dinein-qr/s09.jpg",
"at": 76.3
},
{
"n": 10,
"t": "เปิด/ปิด Table ordering",
"d": "แท็บ Table ordering → เปิด Table ordering visible + Table ordering → Save → Confirm · ต้องเพิ่มโต๊ะก่อนลูกค้าถึงสั่งได้",
"en": "Table ordering",
"ed": "Then turn table ordering off again, Save, and Confirm, so guests can't order at tables yet.",
"img": "amigo/dinein-qr/s10.jpg",
"at": 87.4
},
{
"n": 11,
"t": "เปิดหน้า Tables",
"d": "Food Amigo › Order settings › Order Methods › แท็บ Table ordering › เลื่อนลงถึง Tables · โต๊ะเยอะ เลื่อนลงให้สุดก่อน ให้โหลดครบทุกโต๊ะ",
"en": "Open the Tables page",
"ed": "In Food Amigo, open Order settings, then Order Methods, and choose the Table ordering tab. Scroll down to Tables. If the shop has many tables, scroll to the bottom, so every table is loaded.",
"img": "amigo/dinein-qr-v2/s11.jpg",
"at": 104.9
},
{
"n": 12,
"t": "⌘A แล้ว ⌘C",
"d": "คลิกที่ว่างบนหน้า → ⌘A (เลือกทั้งหน้า) → ⌘C (copy)",
"en": "Select all and copy",
"ed": "Click an empty spot on the page. Press Command A to select everything, then Command C to copy.",
"img": "amigo/dinein-qr-v2/s12.jpg",
"at": 117.6
},
{
"n": 13,
"t": "วางใน Tools (⌘V)",
"d": "Migration Tracker › 🧰 Tools (หรือ Food Amigo › แท็บ Tools) → กด ⌘V หรือวางในกล่องสีเขียว",
"en": "Paste in Tools",
"ed": "Open the Migration Tracker and go to Tools. You'll find the same tool in the Food Amigo Tools tab. Press Command V, or paste into the green box.",
"img": "amigo/dinein-qr-v2/s13.jpg",
"at": 124.2
},
{
"n": 14,
"t": "เช็กตาราง",
"d": "ขึ้นข้อความเขียว “ดึงจากข้อความจริงทั้งหมด” = ตรงกับ Food Amigo 100% · เช็กจำนวนโต๊ะให้ครบ",
"en": "Check the table",
"ed": "Every table appears right away. The green line means each link was taken from the page text, so it matches Food Amigo exactly. Check that the number of tables is right.",
"img": "amigo/dinein-qr-v2/s14.jpg",
"at": 134.1
},
{
"n": 15,
"t": "Download CSV",
"d": "กด ⬇ Download CSV (หรือ 📋 Copy CSV)",
"en": "Download CSV",
"ed": "Press Download CSV. You can also copy it, and paste it somewhere else.",
"img": "amigo/dinein-qr-v2/s15.jpg",
"at": 145.0
},
{
"n": 16,
"t": "ไฟล์ CSV ที่ได้",
"d": "TableNo, URL · 1 แถวต่อ 1 โต๊ะ · เลขหลักเดียวมี 0 ข้างหน้า (01, 02 …)",
"en": "The file",
"ed": "Here is the file. Table number and link, one row per table. Single digit table numbers get a zero in front.",
"img": "amigo/dinein-qr-v2/s16.jpg",
"at": 150.0
},
{
"n": 17,
"t": "สำรอง: screenshot",
"d": "มีแค่รูป → โยนในกรอบเส้นประ · แถวสีเหลือง: กดลองเปิด รอโหลดเสร็จ แล้วดูว่าเลข Table ตรงกับแถว (ลิงก์ผิดไม่ขึ้น error)",
"en": "Backup: screenshot",
"ed": "If you only have a screenshot, drop it in the dashed box. The tool reads the picture, and marks unsure rows in yellow. For those, open the link, wait for the page to load, and check it shows the same table number. A wrong link does not show an error.",
"img": "amigo/dinein-qr-v2/s17.jpg",
"at": 157.6
}
]
},
{
"id": "final-check",
"aud": "internal",
"page": "building",
"title": "Final check — Food Amigo (OLD + NEW)",
"sub": "ภายใน · รวม How to transfer Delivery Area from Gloria Food ไว้ในคลิปนี้ · ตรวจร้านก่อน LIVE ด้วย LFY Recorder: Check Food Amigo — OLD + NEW · copy Delivery zones จากระบบเก่า · รายงาน PASS / FAIL / REVIEW · ตรวจซ้ำใน Tracker",
"video": "amigo/final-check-v3/video.mp4",
"mins": 2,
"sections": [
{
"t": "Final check — Food Amigo (OLD + NEW)",
"from": 1,
"to": 13
}
],
"steps": [
{
"n": 1,
"t": "เริ่ม Recorder",
"d": "เปิด localhost:3210 › พิมพ์ชื่อร้าน › Run mode: Check Food Amigo — OLD + NEW › กด START AUDIT",
"en": "Start the Recorder",
"ed": "Open localhost:3210, type the restaurant name, choose Run mode Check Food Amigo — OLD + NEW, then press Start Audit.",
"img": "amigo/final-check-v3/s01.jpg",
"at": 4.8
},
{
"n": 2,
"t": "Login ระบบเก่า",
"d": "จะเปิด Gloria Food admin พร้อมแถบน้ำเงินของ Recorder › login (ระบบเก่าอ่านอย่างเดียว ไม่แก้อะไร)",
"en": "Log in to the OLD system",
"ed": "A browser opens the old Gloria Food admin with a blue Recorder bar. Log in. The old system is read only.",
"img": "amigo/final-check-v3/s02.jpg",
"at": 13.9
},
{
"n": 3,
"t": "เปิดร้านในระบบเก่า",
"d": "PartnerNet › Restaurants › Management › ค้นชื่อร้าน › คลิกร้าน",
"en": "Open the restaurant",
"ed": "In PartnerNet, go to Restaurants, Management, search the restaurant name and open it.",
"img": "amigo/final-check-v3/s03.jpg",
"at": 21.3
},
{
"n": 4,
"t": "ระบบเก่าเริ่มตรวจเอง",
"d": "ร้านเปิดในแท็บใหม่ได้ · แถบน้ำเงินขึ้นชื่อร้าน › เริ่มเองใน 2–3 วิ (หรือกด Start OLD check) · Recorder ดึงข้อมูลระบบเก่าผ่านหลังบ้าน (API) เอง ไม่ต้องเปิดทีละหน้า: เวลาเปิด วันปิด โซนส่ง ค่าธรรมเนียม โปร ภาษี การชำระเงิน",
"en": "OLD check starts by itself",
"ed": "The bar shows the restaurant name and the check starts by itself. Recorder reads the OLD settings in the background, no need to open each page.",
"img": "amigo/final-check-v3/s04.jpg",
"at": 28.0
},
{
"n": 5,
"t": "Sign in Food Amigo",
"d": "ใช้ login admin ของประเทศนั้น จากแท็บ All Credentials ใน Tracker",
"en": "Sign in to Food Amigo",
"ed": "Use the country admin login from All Credentials in the Tracker.",
"img": "amigo/final-check-v3/s05.jpg",
"at": 38.4
},
{
"n": 6,
"t": "เลือกร้านเดียวกัน",
"d": "มุมซ้ายบน › Search restaurant › เลือกร้าน › ระบบตรวจต่อเอง",
"en": "Pick the same restaurant",
"ed": "Top left, search and pick the restaurant. The check continues by itself.",
"img": "amigo/final-check-v3/s06.jpg",
"at": 42.9
},
{
"n": 7,
"t": "รอ Recorder อ่านทุกหน้า",
"d": "Recorder เปิดทีละหน้าเอง อ่านอย่างเดียว ไม่กด Save · ไม่ต้องคลิกอะไร",
"en": "Wait while Recorder reads each page",
"ed": "Recorder opens each Food Amigo page and reads the settings. Nothing is saved.",
"img": "amigo/final-check-v3/s07.jpg",
"at": 50.9
},
{
"n": 8,
"t": "Popup Delivery zones",
"d": "ถึงขั้น Delivery › popup บอกว่า Food Amigo มีโซนกี่โซน › กด Copy zones from OLD",
"en": "Delivery zones popup",
"ed": "Press Copy zones from OLD, check the table, then Create.",
"img": "amigo/final-check-v3/s08.jpg",
"at": 59.7
},
{
"t": "เช็กตาราง แล้วกด Create",
"d": "ชื่อร้านตรงกันไหม · ชื่อโซน รูปโซน ค่าส่ง ขั้นต่ำ › Create · โซนเดิมใน Food Amigo ไม่ถูกแก้",
"en": "Check the table, then Create",
"ed": "Same restaurant? Check zone name, shape, delivery fee and minimum order, then Create.",
"at": 63.6,
"n": 9,
"img": "amigo/final-check-v3/s09.jpg"
},
{
"t": "เสร็จแล้ว — โซนขึ้นใน Food Amigo เลย",
"d": "กด Create แล้วโซนถูกสร้างใน Food Amigo ทันที ไม่ต้องทำอะไรเพิ่ม · ชื่อโซน รูปโซน ค่าส่ง ยอดขั้นต่ำ มาครบ · ถ้าแผนที่ยังว่างให้รีเฟรชหน้า",
"en": "Done — the zones are in Food Amigo",
"ed": "Nothing else to do. Every zone is created with its fee and minimum order. If the map is still empty, reload the page.",
"at": 69.9,
"n": 10,
"img": "amigo/final-check-v3/s10.jpg"
},
{
"n": 11,
"t": "ตรวจหน้าที่เหลือ",
"d": "Terminal · Reservations · Fees · Opening hours · Promo codes",
"en": "The rest of the check",
"ed": "Terminal, reservations, fees, opening hours and promo codes.",
"img": "amigo/final-check-v3/s11.jpg",
"at": 83.1
},
{
"n": 12,
"t": "อ่านรายงาน",
"d": "PASS = ผ่าน · FAIL / REVIEW = ต้องแก้ + บอกว่าแก้ที่ไหน · ผลขึ้นใน Migration Tracker ด้วย",
"en": "Read the report",
"ed": "Pass is done. Fail and Review show what to fix and where. Results also go to the Migration Tracker.",
"img": "amigo/final-check-v3/s12.jpg",
"at": 92.1
},
{
"t": "ตรวจซ้ำทีหลังใน Migration Tracker",
"d": "Dashboard › Log การตรวจเช็ค (LFY Recorder) › กดเปิดรอบที่ตรวจ: เห็นสิ่งที่ผิดและต้องทำอะไร · แก้เสร็จกด Recheck",
"en": "Check again later in the Migration Tracker",
"ed": "In the Tracker dashboard, open the run in the Recorder check log to see what to fix. Press Recheck after fixing.",
"at": 103.1,
"n": 13,
"img": "amigo/final-check-v3/s13.jpg"
}
]
},
{
"id": "table-reservation",
"aud": "internal",
"also": ["building"],
"title": "How to turn on Table Reservation",
"sub": "ภายใน · ต้องกด Activate (Reservations active) ไม่ใช่แค่เปิด Display · Auto confirm OFF · Receive in Orders Portal ON · ลิงก์จอง · ถ้าเปิดแล้วจองไม่ได้ให้ดูเวลาเปิดจอง",
"video": "amigo/table-reservation-v3/video.mp4",
"mins": 1,
"sections": [
{
"t": "How to turn on Table Reservation",
"from": 1,
"to": 6
}
],
"steps": [
{
"n": 1,
"t": "Reservations › Settings",
"d": "Reservations → Settings · มีลิงก์จองของตัวเอง · เปิด Display Reservations on Storefront → Save",
"en": "Reservations",
"ed": "In the restaurant portal, open Reservations, then Settings. Reservations has its own booking link. Turn on Display Reservations on Storefront, and press Save.",
"img": "amigo/table-reservation-v2/s01.jpg",
"at": 2.5
},
{
"n": 2,
"t": "ยังใช้ไม่ได้",
"d": "เปิดแค่ Display ยังไม่พอ · เปิดลิงก์จองจะขึ้น \"Reservations are not available\"",
"en": "Not active yet",
"ed": "But that alone is not enough. Open the booking link: it still says reservations are not available.",
"img": "amigo/table-reservation-v2/s02.jpg",
"at": 12.7
},
{
"n": 3,
"t": "กด Activate",
"d": "ใต้ชื่อร้านขึ้น Reservations inactive → กด Activate → ใส่อีเมลรับแจ้งเตือนการจอง → Activate reservations",
"en": "Activate",
"ed": "To open bookings, press Activate under the restaurant. Reservations inactive means guests cannot book yet. Enter the email that should get the booking notifications. Then press Activate reservations.",
"img": "amigo/table-reservation-v2/s03.jpg",
"at": 18.7
},
{
"n": 4,
"t": "Reservations active + ตั้งค่าแจ้งเตือน",
"d": "ต้องขึ้น Reservations active (ปุ่มเป็น Deactivate) · Automatically Confirm Reservations = OFF · Receive Reservations in Orders Portal = ON → Save · อันอื่นปล่อยตามระบบ",
"en": "Reservations active",
"ed": "Now it says Reservations active. Under Notifications and Confirmation, turn Automatically Confirm Reservations off, keep Receive Reservations in Orders Portal on, and press Save.",
"img": "amigo/table-reservation-v3/s04.jpg",
"at": 31.3
},
{
"n": 5,
"t": "เช็กลิงก์จอง",
"d": "เปิดลิงก์จองอีกครั้ง → ต้องเลือกจำนวนคน / วัน / เวลาได้",
"en": "Booking link",
"ed": "Open the booking link again. Guests can now choose the party size, date and time.",
"img": "amigo/table-reservation-v2/s05.jpg",
"at": 43.0
},
{
"n": 6,
"t": "ถ้าเปิดแล้วจองไม่ได้ › ดูเวลาเปิดจอง",
"d": "Active แล้วแต่ยังเลือกเวลาไม่ได้ → Opening hours & Location → Opening hours · แท็บ Reservations มีเวลาจองแยก · Sync from Online Shop / Close / Amend availability",
"en": "Reservation hours",
"ed": "If it is active, but guests still cannot book a time, check the reservation hours. Open Opening hours and Location, then Opening hours. Online Shop shows the time zone, and the opening hours for each day. The Reservations tab has its own opening hours and schedule exceptions. You can sync them from the online shop, close availability, or amend it.",
"img": "amigo/table-reservation-v2/s06.jpg",
"at": 47.8
}
]
},
{
"id": "store-website",
"aud": "internal",
"title": "How to edit Store website",
"sub": "ภายใน · Website → Storefront → Open editor: แก้ section, ธีม, ปุ่ม Order Online · ร้าน Migrate ลบ Modal Promo Code · Publish",
"video": "amigo/store-website-v2/video.mp4",
"mins": 1,
"sections": [
{
"t": "How to edit Store website",
"from": 1,
"to": 5
}
],
"steps": [
{
"n": 1,
"t": "แก้เว็บไซต์ (Open editor)",
"d": "Pages ด้านซ้าย, Sections ด้านขวา (เปิด/ปิดได้) · กดดินสอเพื่อแก้หัวข้อ ข้อความ รูป ปุ่ม · แท็บ Background / Style / Settings",
"en": "Website editor",
"ed": "In the restaurant portal, open Website, Storefront, then Open editor. The website editor opens. On the left are the pages. On the right are the sections of each page, each with an on and off switch. Press a section's pencil to edit its title, text, media and buttons. There are tabs for background, style, and settings. Close it, and open another section the same way.",
"img": "amigo/store-website/s01.jpg",
"at": 2.5
},
{
"n": 2,
"t": "ธีมเว็บไซต์",
"d": "Navigation bar (ปุ่ม Order Online), Templates, Colors, Style, Typography, Buttons",
"en": "Website theme",
"ed": "Under Theme, you can change the navigation bar and its Order Online button, the template, colors, style, typography, and buttons.",
"img": "amigo/store-website/s02.jpg",
"at": 25.2
},
{
"n": 3,
"t": "ร้าน Migrate: ลบ Modal Promo Code",
"d": "เฉพาะร้านที่ย้ายมาจากระบบเก่า: หน้า Home › Layout › Modal \"Promo Code\" (VIP MEMBERS) › กดถังขยะ › ✓ ยืนยัน · ลบให้หมดทุกอัน (อาจมีหลายอัน) · ร้านใหม่ไม่ต้องลบ ปล่อยตาม default",
"en": "Migrated store: Promo Code pop-ups",
"ed": "If the store was migrated from another system, delete the Promo Code pop-ups on the Home page. For a brand new store, keep them. Press the bin on the Modal called Promo Code, and confirm with the tick. There can be more than one. Delete every Promo Code modal on the page. When they are gone, the page goes straight to News, Floating Icon and the Hero section.",
"img": "amigo/store-website-v2/promo.jpg",
"at": 33.1
},
{
"n": 4,
"t": "Publish เว็บไซต์",
"d": "กด Publish Website changes → ขึ้น Congrats",
"en": "Publish",
"ed": "Press Publish Website changes. A message says your website is published.",
"img": "amigo/store-website/s03.jpg",
"at": 49.5
},
{
"n": 5,
"t": "กลับ Dashboard",
"d": "Admin Dashboard",
"en": "Dashboard",
"ed": "Admin Dashboard takes you back to the portal's dashboard.",
"img": "amigo/store-website/s04.jpg",
"at": 54.8
}
]
},
{
"id": "live-phone",
"aud": "internal",
"page": "live",
"title": "How to LIVE system on phone",
"sub": "ภายใน · ทดลองส่งออเดอร์จากเว็บไซต์ → checkout → ยืนยันเบอร์ → รับออเดอร์ในแอปบนมือถือ",
"video": "amigo/live-phone-v3/video.mp4",
"mins": 2,
"sections": [
{
"t": "How to LIVE system on phone",
"from": 1,
"to": 5
}
],
"steps": [
{
"n": 1,
"t": "ทดลองสั่งอาหาร",
"d": "Dashboard → Preview → เลือกอาหาร+ตัวเลือก → เลือกสาขา + เวลา (ร้านปิดอยู่ = Schedule order)",
"en": "Test an order",
"ed": "To test the system, send an order from the website. On the dashboard, press Preview to open the online shop. The shop opens for pickup. Ordering at the table isn't available now, so it offers pickup instead. Add a dish, and choose the options. Choose the pickup location and a time. The store is closed now, so pick a scheduled time, and press Schedule order. Add another dish.",
"img": "amigo/live-phone-v2/s01.jpg",
"at": 2.5
},
{
"n": 2,
"t": "Checkout",
"d": "ตะกร้า → Secure checkout → เช็กเวลารับ, ข้อมูลติดต่อ, ทิป, ยอดรวม → Continue to payment",
"en": "Checkout",
"ed": "Open the cart, and press Secure checkout. Checkout shows the pickup time, contact information, tip, and total. Press Continue to payment. Go back, change the contact name to test, and continue to payment again.",
"img": "amigo/live-phone-v2/s02.jpg",
"at": 25.9
},
{
"n": 3,
"t": "ชำระเงิน",
"d": "จ่ายด้วยบัตร หรือ Pay on site (เงินสด/บัตรที่ร้าน) → Pay now",
"en": "Payment",
"ed": "On payment, the customer can pay by card, or choose Pay on site, by cash or card. Press Pay now.",
"img": "amigo/live-phone-v2/s03.jpg",
"at": 39.2
},
{
"n": 4,
"t": "ยืนยันเบอร์โทร",
"d": "ครั้งแรกลูกค้าต้องยืนยันเบอร์ → ใส่อีเมล → Send code → ใส่รหัส 6 หลักจากอีเมล → Confirm",
"en": "Verify phone",
"ed": "The first time, the customer must verify their phone number. Enter an email address, and press Send code. A six-digit code is sent by email. Enter it, and press Confirm.",
"img": "amigo/live-phone-v2/s04.jpg",
"at": 46.1
},
{
"n": 5,
"t": "แอปรับออเดอร์ (บนมือถือ/แท็บเล็ต)",
"d": "ออเดอร์ใหม่เด้งขึ้น → ปรับเวลา ±10 นาที → Confirm order · ออเดอร์ล่วงหน้าไปอยู่ Future · กดดูรายละเอียด/พิมพ์/เริ่มทำ · เมนูซ้าย: Active orders, Order history, Menu, Printer settings, Order control, Busy mode, Volume",
"en": "Orders app",
"ed": "The order is placed. Now open the orders app, the screen the store uses on its phone or tablet. The new order pops up: Scheduled pickup order, with the items and pickup time. Adjust the time with minus or plus ten minutes, then press Confirm order. It moves to Future, because it's scheduled. A note says don't prepare it yet; the app will remind you when to start. Tap the order to see the details, print it, or start preparing the scheduled order. Completed shows finished orders. The menu on the left has Active orders, Order history, Menu, Printer settings, Order control, Busy mode, and Volume.",
"img": "amigo/live-phone-v2/s05.jpg",
"at": 56.8
}
]
},
{
"id": "sold-out",
"aud": "customer",
"title": "How to Mark a Dish Sold Out (Order Inbox)",
"sub": "สำหรับส่งร้าน · ตั้งเมนูหมด / เปิดขายอีกครั้งจากแท็บเล็ต: Menu → Show items → กดสวิตช์ In Stock / Out of Stock",
"video": "amigo/sold-out/video-c1.mp4",
"yt": "https://youtu.be/YmXfTlY_uko",
"mins": 1,
"sections": [
{
"t": "ตั้งเมนูหมด",
"from": 1,
"to": 4
},
{
"t": "เปิดขายอีกครั้ง",
"from": 5,
"to": 5
}
],
"steps": [
{
"n": 1,
"t": "เปิดเมนู",
"d": "กด Menu ที่แถบด้านซ้าย จะเห็นหมวดเมนูทั้งหมดของร้าน",
"en": "Open Menu",
"ed": "On your Order Inbox tablet, tap Menu on the left. You'll see all of your menu categories.",
"img": "amigo/sold-out/s01.jpg",
"at": 7.7
},
{
"n": 2,
"t": "เปิดหมวดอาหาร",
"d": "กด Show items ที่หมวดที่ต้องการ จะเห็นรายการอาหาร แต่ละรายการมีสวิตช์ In Stock",
"en": "Open a category",
"ed": "Tap Show items next to a category to see its dishes. Each dish has an In Stock switch.",
"img": "amigo/sold-out/s02.jpg",
"at": 13.9
},
{
"n": 3,
"t": "ตั้งเมนูหมด (Sold out)",
"d": "กดสวิตช์ของเมนูที่หมด → สวิตช์เป็นสีเทา ขึ้น Out of Stock ลูกค้าสั่งออนไลน์ไม่ได้ · ตั้งหมดได้หลายเมนู",
"en": "Mark a dish sold out",
"ed": "To mark a dish as sold out, tap its switch. It turns grey and shows Out of Stock, so customers can't order it online. You can mark as many dishes as you need.",
"img": "amigo/sold-out/s03.jpg",
"at": 20.1
},
{
"n": 4,
"t": "หมดทุกหมวด",
"d": "เมนูเดียวกันที่อยู่หลายหมวด จะขึ้น Out of Stock ทุกหมวดเอง เช่น Spring Roll ในหมวด Entree",
"en": "Sold out everywhere",
"ed": "If the same dish is in more than one category, it is sold out everywhere. Here, Spring Roll also shows Out of Stock under Entree.",
"img": "amigo/sold-out/s04.jpg",
"at": 30.7
},
{
"n": 5,
"t": "เปิดขายอีกครั้ง",
"d": "ของกลับมามีแล้ว กดสวิตช์อีกครั้ง → ขึ้น In Stock ลูกค้าสั่งได้ตามปกติ",
"en": "Back in stock",
"ed": "When the dish is available again, tap the switch to turn it back on. It shows In Stock, and customers can order it again.",
"img": "amigo/sold-out/s05.jpg",
"at": 39.7
}
]
},
{
"id": "printer-connect",
"aud": "customer",
"also": ["internal"],
"title": "Connect a Receipt Printer (Order Inbox)",
"sub": "สำหรับส่งร้าน · เชื่อมเครื่องปริ้นใบเสร็จกับแอป Order Inbox: Printer settings → Allow → เลือกเครื่องปริ้น → ขนาดกระดาษ → Test print → ปริ้นออเดอร์",
"video": "amigo/printer-connect/video-c1.mp4",
"yt": "https://youtu.be/c2AIMivK9cM",
"mins": 2,
"sections": [
{
"t": "เชื่อมเครื่องปริ้น",
"from": 1,
"to": 5
},
{
"t": "เช็คและตั้งค่าการปริ้น",
"from": 6,
"to": 7
},
{
"t": "ปริ้นออเดอร์",
"from": 8,
"to": 9
}
],
"steps": [
{
"n": 1,
"t": "เปิด Printer settings",
"d": "เปิดเมนูด้านซ้าย กด Printer settings · ใต้ Receipts print to ตอนนี้ใช้เครื่องปริ้นในแท็บเล็ต (Built-in) → ใต้ External printer กด Connect a printer",
"en": "Open Printer settings",
"ed": "On your Order Inbox tablet, open Printer settings from the menu on the left. Under Receipts print to, the tablet's built-in printer is selected. To use a receipt printer, tap Connect a printer.",
"img": "amigo/printer-connect/s01.jpg",
"at": 7.9
},
{
"n": 2,
"t": "กด Allow ค้นหาอุปกรณ์ใกล้เคียง",
"d": "ครั้งแรกแท็บเล็ตจะถามสิทธิ์ค้นหาอุปกรณ์ใกล้เคียง → กด Allow เพื่อให้ Order Inbox หาเครื่องปริ้นเจอ",
"en": "Allow nearby devices",
"ed": "The first time, the tablet asks for permission to find nearby devices. Tap Allow, so Order Inbox can find your printer.",
"img": "amigo/printer-connect/s02.jpg",
"at": 20.6
},
{
"n": 3,
"t": "หาเครื่องปริ้นในแท็บ Available",
"d": "เปิดเครื่องปริ้น ต่อ Wi-Fi เดียวกัน หรือจับคู่ Bluetooth · ไม่เจอให้กด Search → กด Connect ที่เครื่องปริ้นของร้าน",
"en": "Find your printer",
"ed": "Open the Available tab. Make sure the printer is switched on and on the same Wi-Fi, or paired by Bluetooth. If you don't see it, tap Search. Then tap Connect next to your printer.",
"img": "amigo/printer-connect/s03.jpg",
"at": 29.4
},
{
"n": 4,
"t": "เลือกขนาดกระดาษแล้ว Save",
"d": "ขึ้น Connected แล้วเลือก Paper width (ส่วนใหญ่ 80 mm) → กด Save",
"en": "Choose paper width and save",
"ed": "When it shows Connected, choose the paper width. Most receipt printers use 80 millimetres. Then tap Save.",
"img": "amigo/printer-connect/s04.jpg",
"at": 41.2
},
{
"n": 5,
"t": "บันทึกเครื่องปริ้นแล้ว",
"d": "ขึ้น Printer saved · เครื่องปริ้นอยู่ในแท็บ Saved สถานะ Connected",
"en": "Printer saved",
"ed": "You'll see Printer saved, and your printer now appears in the Saved tab, marked Connected.",
"img": "amigo/printer-connect/s05.jpg",
"at": 48.5
},
{
"n": 6,
"t": "พร้อมปริ้น + Test print",
"d": "ปิดหน้านี้ · Printer settings ขึ้น Ready to print และเลือก External printer แล้ว → กด Test print เช็คว่าปริ้นออก",
"en": "Ready to print",
"ed": "Close this screen. Printer settings now shows Ready to print, with your printer selected under External printer. Tap Test print to check that it prints.",
"img": "amigo/printer-connect/s06.jpg",
"at": 54.6
},
{
"n": 7,
"t": "ปริ้นออเดอร์ใหม่อัตโนมัติ",
"d": "เปิด Print new orders automatically ไว้ ออเดอร์ใหม่จะปริ้นเอง · ตั้งจำนวนสำเนาต่อออเดอร์ได้ (Copies per order)",
"en": "Automatic printing",
"ed": "Keep Print new orders automatically switched on, so every new order prints by itself. You can also choose how many copies print for each order.",
"img": "amigo/printer-connect/s07.jpg",
"at": 64.4
},
{
"n": 8,
"t": "ปริ้นออเดอร์ซ้ำ",
"d": "Order History → กดออเดอร์ → กด Print",
"en": "Print an order again",
"ed": "To print an order again, open Order History, tap the order, then tap Print.",
"img": "amigo/printer-connect/s08.jpg",
"at": 73.7
},
{
"n": 9,
"t": "ใบเสร็จออกจากเครื่องปริ้น",
"d": "ใบเสร็จออกทันที · เครื่องปริ้นพร้อมรับออเดอร์ใหม่แล้ว",
"en": "Your receipt prints",
"ed": "The receipt prints straight away. That's it: your printer is connected and ready for new orders.",
"img": "amigo/printer-connect/s09.jpg",
"at": 79.1
}
]
},
{
"id": "first-delivery-howto",
"aud": "customer",
"also": ["billing"],
"title": "Delivery Orders with FIRST (3rd-party Delivery)",
"sub": "สำหรับส่งร้าน · ร้านจะเห็นอะไรเมื่อมีออเดอร์ Delivery ผ่าน FIRST: รับออเดอร์ · เวลาเตรียม · คนขับ · สถานะ · ถ้า FIRST ยกเลิก",
"video": "amigo/first-delivery/video-c1.mp4",
"yt": "https://youtu.be/BZ-6oFlKeGM",
"mins": 3,
"sections": [
{
"t": "ลูกค้าสั่ง",
"from": 1,
"to": 3
},
{
"t": "รับออเดอร์ & รอคนขับ",
"from": 4,
"to": 8
},
{
"t": "คนขับรับงาน & ติดตามบนแผนที่",
"from": 9,
"to": 13
},
{
"t": "ถ้า FIRST ยกเลิก & สรุป",
"from": 14,
"to": 16
}
],
"steps": [
{
"n": 1,
"t": "ลูกค้าสั่ง Delivery",
"d": "ลูกค้าเลือก Delivery ใส่ที่อยู่ เลือก ASAP หรือสั่งล่วงหน้า · เห็นเวลาส่งโดยประมาณ (เช่น 30–40 นาที)",
"en": "Customer orders delivery",
"ed": "When a customer orders delivery from your website, they choose Delivery, enter their address and pick ASAP or a later time. The estimated delivery time is shown, here 30 to 40 minutes.",
"img": "amigo/first-delivery/s01.jpg",
"at": 17.6
},
{
"n": 2,
"t": "ค่าส่งตอนชำระเงิน",
"d": "ค่าส่งบวกในบิลของลูกค้าตอน checkout · ลูกค้าให้ทิปทีมร้านได้",
"en": "Delivery fee at checkout",
"ed": "At checkout, the delivery fee is added to the customer's bill, and they can add a tip for your team before paying.",
"img": "amigo/first-delivery/s02.jpg",
"at": 30.4
},
{
"n": 3,
"t": "หน้าติดตามของลูกค้า",
"d": "หลังจ่ายเงิน ลูกค้าเห็นสถานะ: Received → Confirmed → Preparing → On the way",
"en": "Customer tracker",
"ed": "After paying, the customer sees their order tracker: Received, Confirmed, Preparing and On the way.",
"img": "amigo/first-delivery/s03.jpg",
"at": 37.1
},
{
"n": 4,
"t": "ออเดอร์ Delivery ใหม่ (จอสีน้ำเงิน)",
"d": "มีเวลานับถอยหลังให้รับออเดอร์ · เวลารับของเป็นแค่ค่าประมาณ · ดู Price details แล้วกด CONFIRM ORDER",
"en": "New delivery order",
"ed": "On your orders screen, a new delivery order appears in blue with a countdown to accept it. The pickup time is only a rough estimate for now. Open Price details to check the items, then press Confirm order.",
"img": "amigo/first-delivery/s04.jpg",
"at": 43.7
},
{
"n": 5,
"t": "ยืนยันเวลาเตรียมอาหาร",
"d": "ทันเวลา → Yes, let's go! · ไม่ทัน → No, change time · ระบบแจ้งลูกค้าให้อัตโนมัติ",
"en": "Preparation time",
"ed": "Next, confirm your preparation time. If the time works for you, press Yes, let's go. If not, press No, change time. The customer is updated automatically.",
"img": "amigo/first-delivery/s05.jpg",
"at": 58.7
},
{
"n": 6,
"t": "ยังไม่ต้องทำอาหาร",
"d": "ออเดอร์ไปอยู่ Future: Do not prepare yet · FIRST กำลังหาคนขับ (Finding a courier) · ระบบจะบอกเมื่อถึงเวลาเริ่มทำ",
"en": "Don't prepare yet",
"ed": "The order now waits in Future with the message: Do not prepare yet. FIRST is finding a courier, and you'll be told when to start cooking.",
"img": "amigo/first-delivery/s06.jpg",
"at": 74.2
},
{
"n": 7,
"t": "รายละเอียดการส่ง",
"d": "กดที่ออเดอร์: สถานะคนขับ เวลารับ / ส่งโดยประมาณ เลขอ้างอิง FIRST · ยกเลิกคนขับ (Cancel courier) ได้ก่อนคนขับมารับ",
"en": "Delivery details",
"ed": "Tap the order to see the delivery details: the courier status, the estimated pickup and drop-off times, and the FIRST reference number. You can cancel the courier any time before they pick up the food.",
"img": "amigo/first-delivery/s07.jpg",
"at": 82.8
},
{
"n": 8,
"t": "ลูกค้าจ่ายแล้ว",
"d": "Customer already paid · ไม่ต้องเก็บเงินตอนส่ง · แถบล่างบอกเวลาคนขับมารับโดยประมาณ",
"en": "Already paid",
"ed": "The customer has already paid online, so there is nothing to collect at the door. The bottom bar shows the estimated driver pickup time.",
"img": "amigo/first-delivery/s08.jpg",
"at": 95.3
},
{
"n": 9,
"t": "คนขับรับงานแล้ว (จอสีส้ม)",
"d": "DRIVER ASSIGNED · บอกเวลารับของ + เวลาเตรียม (เช่น 15 นาที) · กด PRINT & START PREPARING NOW = ปริ้นตั๋วและเริ่มทำอาหารตอนนี้",
"en": "Driver assigned",
"ed": "When a driver accepts the job, the screen turns orange: Driver assigned. It shows the pickup time and your preparation time, here 15 minutes. Press Print and start preparing now. Your ticket prints, and this is when you start cooking.",
"img": "amigo/first-delivery/s09.jpg",
"at": 104.0
},
{
"n": 10,
"t": "คนขับกำลังมา",
"d": "สถานะ On the way to the restaurant + แผนที่ · ยังยกเลิกคนขับได้ก่อนรับของ แต่ FIRST อาจเก็บค่าธรรมเนียม",
"en": "Courier on the way",
"ed": "The order details now show the courier on the way to your restaurant, with a live map. You can still cancel the courier before pickup, but FIRST may charge a fee.",
"img": "amigo/first-delivery/s10.jpg",
"at": 118.8
},
{
"n": 11,
"t": "ดูแผนที่",
"d": "ซูมแผนที่เพื่อดูว่าร้านอยู่ตรงไหนและคนขับอยู่ไหนแล้ว · จุดสีน้ำเงิน = ร้านของคุณ · จุดสีเขียว = คนขับ (เคลื่อนเข้าหาร้าน) · บนคอมกด Command / Ctrl ค้างแล้วเลื่อนเมาส์เพื่อซูม",
"en": "Reading the map",
"ed": "Zoom in on the map to see where your restaurant is and where the courier is right now. The blue dot is your restaurant, and the green dot is the courier. Watch the green dot move toward you as the courier gets closer. On a computer, hold Command or Control and scroll to zoom.",
"img": "amigo/first-delivery/s11.jpg",
"at": 128.7
},
{
"n": 12,
"t": "อัปเดตอัตโนมัติ",
"d": "เวลารับของขยับได้ตามคนขับ · ถึงร้านแล้วสถานะเปลี่ยนเป็น At the restaurant",
"en": "Live updates",
"ed": "Times and status update automatically. The pickup time can move a few minutes as the courier gets closer, and the status changes to At the restaurant when they arrive.",
"img": "amigo/first-delivery/s12.jpg",
"at": 145.8
},
{
"n": 13,
"t": "ส่งของให้คนขับ",
"d": "ส่งอาหารให้คนขับแล้วกด Mark as complete",
"en": "Mark as complete",
"ed": "Hand the food to the courier, then tap Mark as complete.",
"img": "amigo/first-delivery/s13.jpg",
"at": 160.8
},
{
"n": 14,
"t": "ถ้า FIRST ยกเลิก",
"d": "ออเดอร์ย้ายไป Completed และขึ้นว่า Cancelled by FIRST",
"en": "If FIRST cancels",
"ed": "If FIRST cancels a delivery, the order moves to Completed and is marked Cancelled by FIRST.",
"img": "amigo/first-delivery/s14.jpg",
"at": 164.8
},
{
"n": 15,
"t": "ลูกค้าได้เงินคืน",
"d": "เปิดดูรายละเอียด: FIRST ยกเลิกการส่ง ออเดอร์ถูกยกเลิก และคืนเงินลูกค้าแล้ว · มีคำถามติดต่อทีม support",
"en": "Customer refunded",
"ed": "Open the order to see what happened. Here, FIRST cancelled the delivery, the order was cancelled and the customer was refunded. If you have any questions, contact our support team.",
"img": "amigo/first-delivery/s15.jpg",
"at": 171.0
},
{
"n": 16,
"t": "สรุปสั้น ๆ",
"d": "เริ่มทำอาหารเมื่อขึ้น DRIVER ASSIGNED เท่านั้น · เปิดหน้าออเดอร์ไว้ตลอดจะได้ไม่พลาดออเดอร์ใหม่",
"en": "Quick tips",
"ed": "Remember: only start cooking when you see Driver assigned, and keep your orders screen open so you never miss a new delivery order.",
"img": "amigo/first-delivery/s16.jpg",
"at": 182.2
}
]
}
];
// Flow sheets (one image per language), shown above the step-by-step guides
export const AMIGO_DOCS = [
  { id: 'first-delivery', aud: 'internal', icon: '💰', title: 'ราคาค่าส่ง FIRST Delivery', sub: 'ราคาที่ FIRST เก็บ LFY ต่อ 1 delivery', callout: '💵 ค่าส่งที่ลูกค้าจ่าย = <b>ราคาในตาราง + 1.50</b> <span>(ค่าบริการระบบหาคนขับ)</span><small>ระบบคำนวณและแสดงให้ลูกค้าเองที่หน้า checkout · <b>ไม่ต้องตั้งค่าอะไร</b></small>',
    added: '2026-12-24',
    extras: [
    { title: '💰 ราคาค่าส่ง FIRST Delivery (Pricing proposal · 16 Nov 2026)', added: '2026-12-15', tabs: true,
      pages: [['🇦🇺 Australia (AUD · ราคาตาม km)', 'amigo/first-delivery/pricing-au.png'], ['🇬🇧 United Kingdom (GBP · ราคาตาม mile)', 'amigo/first-delivery/pricing-uk.png'],
        ['🇺🇸 United States (USD · ราคาตาม mile)', 'amigo/first-delivery/pricing-us-1.png'], ['🇺🇸 United States · Catering', 'amigo/first-delivery/pricing-us-2.png']],
      note: '💵 ค่าส่งที่ลูกค้าเห็น = ราคาในตารางนี้ + 1.50 (ค่าบริการระบบหาคนขับ) · ระบบคำนวณและแสดงให้ลูกค้าเองที่หน้า checkout ไม่ต้องตั้งค่าอะไร · ราคาที่ FIRST เก็บ LFY ต่อ 1 delivery (= fleet ที่ถูกที่สุด + ค่า dispatch) · FIRST ไม่เก็บเงินจากร้าน · ฝั่งร้าน: ตั้งแต่ 24 ธ.ค. 2026 Stripe หักค่าส่งเป็น Local For You fee ให้อัตโนมัติ (ดูกล่อง 💳 ด้านบน) · ข้อมูลภายใน ห้ามส่งให้ร้าน' }] }
];
export const AMIGO_SOON = [];

const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Renders every guide (🎬 video / 📄 document) + the "coming soon" list into `el`.
// getUrls(paths) -> Promise<{path: signedUrl}>  (private bucket, so URLs come from the caller)
const LV = { 'Core': ['⭐ Core', 'core'], 'Good to know': ['💡 Good to know', 'gtk'], 'Deep dive': ['🔬 Deep dive', 'deep'] };
const vimeoEmbed = u => { const m = String(u || '').match(/vimeo\.com\/(?:video\/)?(\d+)(?:\/([0-9a-f]+))?/i); return m ? `https://player.vimeo.com/video/${m[1]}?${m[2] ? 'h=' + m[2] + '&' : ''}autoplay=1&dnt=1` : ''; };
// getLib() -> Promise<{at, rows:[{id,module,title,covers,level,status,url}]}>  (live from Food Amigo's own sheet)
// Billing flow · Food Amigos × FIRST Delivery — original images (internal), shown in the folded FIRST group
const FD_SHOTS = [1, 2, 3, 4, 5, 6, 7].map(i => [4, 5].includes(i) ? `amigo/first-connect/v3/s0${i}.jpg` : [1, 2, 6, 7].includes(i) ? `amigo/first-delivery/flow/d${i}.jpg` : `amigo/first-delivery/flow/c${i}.jpg`);
const BILL_PAGES = [['💳 ใครจ่ายเงินใคร (Option B)', 'amigo/first-delivery/billing-optb.png'], ['📊 เทียบ A vs B + ขั้นตอนเปิดร้าน', 'amigo/first-delivery/billing-p1.png'], ['💵 เส้นทางเงิน 1 ออเดอร์ + ข้อดี/ข้อเสีย', 'amigo/first-delivery/billing-p2.png']];
// LIVE Process for Food Amigo (same order as the CW LIVE Project Flow; steps differ for the Order Inbox app)
const FA_PLAY = 'https://play.google.com/store/apps/details?id=com.ordersportalgeneric.oms&hl=en';
const FA_IOS = 'https://apps.apple.com/at/app/order-inbox-orders/id6813492152?l=en-GB&platform=ipad';
const FA_LOGIN = 'https://orders.orders-portal.com/login?partner=local-for-you';
const FAA = n => `amigo/live-fa/app${n}.png`;
const FA_LIVE = [
  { t: 'ติดต่อร้าน', d: ['โทรหาร้านตามเวลานัด แนะนำตัว และบอกว่าจะเปิดระบบรับออเดอร์ใหม่ (Food Amigo) ด้วยกันในสาย', 'เปิด Restaurant portal ของร้านเตรียมไว้ (รหัส admin อยู่ในแท็บ 🔑 All Credentials)'], img: [] },
  { t: 'ให้ร้านดาวน์โหลดแอป Order Inbox', d: ['Android: เปิด Play Store ค้นหา "Order Inbox" หรือส่งลิงก์ให้ร้าน', 'iPhone / iPad: เปิด App Store ค้นหา "Order Inbox – Orders"', 'กด Install แล้วเปิดแอป'], store: 1, img: [FAA(1)] },
  { t: 'เข้า Orders Portal (Launch orders portal)', d: ['เร็วสุด: Restaurant portal › แถบไอคอนซ้าย › ไอคอนแท็บเล็ต "Launch orders portal" › เปิด Orders Portal และ login ให้อัตโนมัติ ไม่ต้องใส่รหัส', 'ถ้าเข้าไม่ได้ / ใช้บนแอปหรือเครื่องของร้าน: login ด้วย Username + Password จาก Order settings › Staff credentials (ยังไม่มีให้ตั้งแล้ว Save)', 'ใช้บนเว็บได้ด้วย (คอม / แท็บเล็ต) ที่ orders.orders-portal.com'], login: 1, img: ['amigo/live-fa/launch.jpg', 'amigo/busy-mode/s01.jpg'], guide: 'busy-mode' },
  { t: 'แนะนำหน้ารับออเดอร์ + เปิดเสียง', d: ['แถบเขียวด้านบน: Prepare now · Future (ออเดอร์ล่วงหน้า) · Completed · Revenue = ยอดขายวันนี้', 'เมนู ☰ ด้านซ้าย: Active orders · Order history · Menu · Printer settings · Order control · Busy mode · Volume', 'ให้ร้านเปิด Volume ให้ดัง จะได้ยินเสียงตอนออเดอร์เข้า'], img: [FAA(1)] },
  { t: 'เชื่อมเครื่องปริ้น', d: ['☰ › Printer settings › ใต้ External printer กด Connect a printer', 'ครั้งแรกกด Allow ให้ค้นหาอุปกรณ์ใกล้เคียง', 'เปิดเครื่องปริ้น ต่อ Wi-Fi เดียวกัน หรือจับคู่ Bluetooth · แท็บ Available กด Connect ที่เครื่องของร้าน', 'เลือก Paper width (ส่วนใหญ่ 80 mm) › Save · ขึ้น Printer saved'], img: ['amigo/printer-connect/s01.jpg', 'amigo/printer-connect/s03.jpg'], guide: 'printer-connect' },
  { t: 'Test print + ปริ้นออเดอร์อัตโนมัติ', d: ['Printer settings ขึ้น Ready to print · กด Test print ให้กระดาษออก', 'เปิด Print new orders automatically ไว้ · ตั้ง Copies per order ได้', 'ถ้าใช้เครื่องปริ้นในแท็บเล็ต เลือก Built-in printer แล้วกด Test print'], img: ['amigo/printer-connect/s06.jpg', FAA(5)], guide: 'printer-connect' },
  { t: 'Order control + Busy mode', d: ['Order control › My order methods: เปิดช่องทางที่ร้านใช้ (เช่น Delivery orders on)', 'ปิดรับชั่วคราว: How long will you be unavailable? เลือก 10 นาที – Rest of the day › Confirm', 'Busy mode: เพิ่มเวลาเตรียมอาหารตอนร้านยุ่ง › Save'], img: [FAA(4), 'amigo/busy-mode/s03.jpg'], guide: 'busy-mode' },
  { t: 'ส่ง Test order จากเว็บไซต์', d: ['MIG: Restaurant portal › Dashboard › Preview › เลือกอาหาร (ร้านปิดอยู่ให้เลือก Schedule order)', 'Secure checkout › Continue to payment › Pay on site › Pay now', 'ครั้งแรกต้องยืนยันเบอร์: ใส่อีเมล › Send code › ใส่รหัส 6 หลักจากอีเมล › Confirm'], img: ['amigo/live-phone-v2/s01.jpg', 'amigo/live-phone-v2/s03.jpg'], guide: 'live-phone' },
  { t: 'ร้านกดรับออเดอร์', d: ['ออเดอร์ใหม่เด้งขึ้นพร้อมเสียง · สอนร้านกด − 10 / + 10 min เพื่อปรับเวลา แล้วกด CONFIRM ORDER', 'ออเดอร์ล่วงหน้าไปอยู่ Future (แอปเตือนเมื่อถึงเวลาทำ) · ออเดอร์ทันทีอยู่ Prepare now › ทำเสร็จกด Mark ready', 'เครื่องปริ้นต้องปริ้นใบออเดอร์ออก ✅'], img: ['amigo/live-phone-v2/s05.jpg', FAA(1)], guide: 'live-phone' },
  { t: 'Order history', d: ['บอกร้าน: ถ้ามีปัญหาเล็กน้อย ให้โทรคุยกับลูกค้าก่อน Reject', 'Order history: ดูออเดอร์ย้อนหลัง ยอดขาย ทิป Refund และกด Print เพื่อพิมพ์ซ้ำ'], img: [FAA(2)], guide: 'live-phone' },
  { t: 'สอนตั้งเมนูหมด (Sold out)', d: ['☰ › Menu › เลือกหมวด › กดสวิตช์ของเมนูที่หมด (สีเทา = Out of stock ลูกค้าสั่งไม่ได้)', 'ของกลับมามี กดสวิตช์อีกครั้ง = In stock'], img: ['amigo/sold-out/s03.jpg', FAA(3)], guide: 'sold-out' },
  { t: 'จบสาย', d: ['แอป Order Inbox เปิดค้างไว้ และเปิดเสียงดัง', 'เครื่องปริ้น Test print ผ่าน + ปริ้นออเดอร์อัตโนมัติ', 'รับ Test order ได้ ✅'], img: [] },
];
/* links IT needs for the Online Order + Table Reservation buttons (Food Amigo) */
function faItLinks() {
  const req = 'Please update the buttons on this restaurant\'s website to the new Food Amigo links:\nOnline Order: (paste link)\nTable Reservation: (paste link)';
  return `<div class="ton faitl"><div class="spt">🔗 เอาลิงก์ Food Amigo ไปแนบให้ IT (2 ลิงก์)</div><ol>
      <li><b>ลิงก์ Online Order:</b> Restaurant portal › Dashboard › กด <b>Preview ↗</b> ข้าง Home › หน้าร้านเปิดขึ้นมา › คัดลอก URL จากช่องบนสุด (แบบ <code>ชื่อร้าน.online-orders.com/ชื่อร้าน</code>)</li>
      <li><b>ลิงก์ Table Reservation:</b> Restaurant portal › <b>Reservations › Settings</b> › ลิงก์อยู่บนสุด (แบบ <code>https://ชื่อร้าน.table-reserve.com</code>)</li>
      <li><b>⚠️ ถ้าระบบเก่าเปิด Table Reservation ไว้ ต้องกด Activate</b> · เปิดแค่ Display ไม่ได้แปลว่าจองได้ · ใต้ชื่อร้านถ้าขึ้น <b>Reservations inactive</b> (ปุ่มน้ำเงิน Activate ยังอยู่) ลิงก์จะขึ้นว่า "Reservations are not available" › กด <b>Activate</b> › ใส่อีเมลรับแจ้งเตือนการจอง › <b>Activate reservations</b> › ต้องขึ้น <b>Reservations active</b> (ปุ่มเปลี่ยนเป็น Deactivate)</li>
      <li>หลัง Activate เช็ก Notifications & Confirmation: <b>Automatically Confirm Reservations = OFF</b> · <b>Receive Reservations in Orders Portal = ON</b> › Save · อันอื่นปล่อยตามที่ระบบตั้งไว้</li>
      <li>เปิดลิงก์จองโต๊ะเช็กอีกครั้ง: ต้องเลือกจำนวนคน / วัน / เวลาได้ (1. Find a table) แล้วค่อยส่งให้ IT</li>
      <li>วาง 2 ลิงก์ใน sub item ของ Monday IT board</li></ol>
    <div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn s" data-amsh="${esc(req)}">📋 Copy ข้อความ request (Food Amigo)</button><a class="btn s p" href="#" data-amto-guide="table-reservation">▶ ดูคลิป Table Reservation</a></div>
    <div class="falweb">${[['s01', 'Online Order: Preview › copy URL'], ['s02', 'Reservations › Settings: ลิงก์ + Activate'], ['s03', 'ใส่อีเมล › Activate reservations'], ['s04', 'ต้องขึ้น Reservations active'], ['s05', 'ลิงก์จองโต๊ะใช้ได้']].map(([n, t]) => `<figure><img data-amimg="amigo/it-links/${n}.jpg" class="falimg" alt="${t}" loading="lazy"><figcaption>${t}</figcaption></figure>`).join('')}</div></div>`;
}
function faLiveCard(share) {
  const cw = share && share.cwAfter ? share.cwAfter() : null;
  const custLink = id => { const u = share && share.get && share.get(id); return u ? `<button class="btn s" data-amsh="${esc(u)}">🔗 Copy ลิงก์</button>` : ''; };
  const CUST = [['busy-mode', 'Busy mode'], ['restaurant-backend', 'Restaurant Admin (หลังบ้าน)'], ['printer-connect', 'เชื่อมเครื่องปริ้น'], ['sold-out', 'ตั้งเมนูหมด'], ['first-delivery-howto', 'Delivery กับ FIRST']];
  return `<div class="card falhead"><div class="small" style="font-weight:700;letter-spacing:.06em;color:#FCA5A5">ON-CALL CLIENT ONBOARDING · FOOD AMIGO</div>
      <h2 style="margin:2px 0;color:#fff;font-size:20px">🔴 LIVE PROJECT FLOW <small style="color:#CBD5E1">ขั้นตอนพาร้านเปิดระบบ Food Amigo ขณะอยู่ในสาย · ลำดับเดียวกับ LIVE Process ของ CW</small></h2>
      <div style="color:#E2E8F0">🚀 เป้าหมายจบสาย: <b>แอป Order Inbox เปิดค้าง + เครื่องปริ้น Test print สำเร็จ + รับ Test order ได้</b></div>
      <div class="fsteps" style="margin-top:8px">${FA_LIVE.map((s, i) => `<a href="#fal${i}" class="fchip" data-faljump="${i}">${i + 1}. ${esc(s.t)}</a>`).join('')}<a href="#falafter" class="fchip a" data-faljump="after">หลังวางสาย</a><a href="#fal-clips" class="fchip a" data-faljump="clips">🎬 คลิป LIVE</a></div></div>
    ${FA_LIVE.map((s, i) => `<div class="card falstep" id="fal${i}"><div class="falbody"><div class="fnum">${i + 1}</div><div style="flex:1;min-width:0">
        <h3 style="margin:2px 0 6px">${esc(s.t)}</h3><ul>${s.d.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
        <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px">
          ${s.store ? `<a class="btn s" href="${FA_PLAY}" target="_blank" rel="noopener">▶ Play Store (Android)</a><a class="btn s" href="${FA_IOS}" target="_blank" rel="noopener">🍎 App Store (iPhone / iPad)</a>` : ''}
          ${s.login ? `<a class="btn s" href="${FA_LOGIN}" target="_blank" rel="noopener">🔗 Orders Portal (เว็บ)</a><button class="btn s" data-amsh="${FA_LOGIN}">📋 Copy ลิงก์</button>` : ''}
          ${s.guide ? `<a class="btn s p" href="#" data-amto-guide="${s.guide}">▶ ดูวิดีโอ / ขั้นตอนเต็ม</a>` : ''}</div></div></div>
        ${s.img.length ? `<div class="falpics">${s.img.map(p => `<img data-amimg="${esc(p)}" class="falimg" alt="${esc(s.t)}" loading="lazy">`).join('')}</div>` : ''}</div>`).join('')}
    <div class="card" id="falafter"><h2>📨 หลังวางสาย (MIG ต้องทำทุกร้าน)</h2><div class="after">
      ${cw ? cw.a : ''}
      <div class="ac"><div class="an">A+</div><div><b>ลิงก์ How-to ของ Food Amigo ส่งให้ร้าน</b> <span class="small muted">ลิงก์ Google Drive (Anyone with the link)</span>
        <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px">${CUST.map(([id, n]) => `<span class="falcust">${esc(n)} ${custLink(id)}</span>`).join('')}</div></div></div>
      ${cw ? cw.b : ''}
      <div class="ac"><div class="an">C</div><div><b>เว็บไซต์ร้านเป็นแบบไหน?</b>
        <div class="split"><div class="sp cw"><div class="spt">🌐 เว็บ Food Amigo (Store website)</div><ul><li>MIG เชื่อมโดเมนร้านเองใน Restaurant portal + Cloudflare DNS</li><li>บอกร้าน: <b>ใช้ระบบใหม่ได้ทันที</b></li></ul>
          <div class="ton"><div class="spt">🧑‍💻 ขั้นตอนเชื่อมโดเมนร้าน (จากคลิป How to Connect Domain)</div><ol>
            <li><b>Restaurant Portal:</b> Website › Storefront › <b>Open editor</b> › กดปุ่ม <b>Domain</b> มุมขวาบน</li>
            <li>ใส่โดเมนร้าน (ไม่ต้องใส่ www) › <b>Save</b> › ระบบขึ้น 2 records: <b>A</b> (Name <code>@</code> · <code>216.150.1.1</code>) และ <b>CNAME</b> (Name <code>www</code> · <code>caf4f56b06d18a28.vercel-dns-016.com</code>) · ขึ้น Invalid Configuration ตอนนี้ปกติ</li>
            <li><b>Cloudflare:</b> เลือกโดเมนร้าน › DNS › Records › <b>+ Add record</b> · ใส่ <b>A</b> = @ → 216.150.1.1 และ <b>CNAME</b> = www → <code>caf4f56b06d18a28.vercel-dns-016.com</code></li>
            <li>Edit ทั้ง 2 record ให้ Proxy status เป็น <b>Proxied</b> (เมฆสีส้ม) › Save</li>
            <li>กลับ Food Amigo กด <b>Refresh</b> ทั้ง 2 ช่อง จนขึ้น <b>Valid</b> · ถ้า Cloudflare ขึ้น pending ต้องเปลี่ยน Name Servers ที่ผู้ให้บริการโดเมนเดิมก่อน (เก็บ NS เดิมไว้) · DNS ใช้เวลาได้ถึง 24 ชม.</li></ol>
            <div class="row" style="gap:6px;flex-wrap:wrap"><a class="btn s p" href="#" data-amto-guide="connect-domain">▶ ดูคลิป How to Connect Domain</a><button class="btn s" data-amsh="216.150.1.1">📋 Copy A record (216.150.1.1)</button><button class="btn s" data-amsh="caf4f56b06d18a28.vercel-dns-016.com">📋 Copy CNAME (www)</button><a class="btn s" href="https://dash.cloudflare.com/" target="_blank" rel="noopener">☁️ Cloudflare</a><a class="btn s" href="#" data-amto-guide="store-website">✏️ แก้หน้าเว็บ (Store website)</a></div></div>
          <div class="falweb">${[['s03', 'ใส่โดเมน › ได้ A + CNAME'], ['s05', 'Cloudflare: A record'], ['s06', 'Cloudflare: CNAME www'], ['s07', 'ตรวจ A + CNAME › Refresh'], ['s08', 'Proxied (เมฆสีส้ม)'], ['s09', 'Valid · DNS ถึง 24 ชม.']].map(([n, t]) => `<figure><img data-amimg="amigo/connect-domain/${n}.jpg" class="falimg" alt="${t}" loading="lazy"><figcaption>${t}</figcaption></figure>`).join('')}</div></div>
          ${cw ? cw.it + faItLinks() + '</div>' : ''}</div></div></div>
      <div class="ac"><div class="an">C+</div><div><b>ร้านใช้ Delivery กับ FIRST?</b> เปิด Toggle FIRST ที่ Order Methods › Delivery › Delivery mode <a class="btn s" href="#" data-ampage-go="billing">🚚 แท็บ FIRST Delivery</a></div></div>
      ${cw ? cw.d : ''}
      ${cw ? cw.e : ''}
      <div class="ac"><div class="an">F</div><div><b>บันทึกผล LIVE</b> <span class="small muted">กด Record LIVE แล้วกรอกฟอร์ม ระบบแจ้งกลุ่ม Google Chat ให้เอง</span>
        <div class="row" style="margin-top:8px;gap:8px">${cw ? '<button class="btn r" data-new="live">🔴 Record LIVE</button>' : ''}</div></div></div>
    </div></div>`;
}
const LIVE_ORDER = ['live-phone', 'dinein-qr', 'own-delivery'];
/* next stores to open (list kept in content key fa_next_queue) — shown at the bottom of Building Process */
function nextQueueCard(share) {
  const q = share && share.nextQueue ? share.nextQueue() : null; if (!q) return '';
  const L = q.stores, done = L.filter(x => x.live).length;
  const tagC = t => /booking/i.test(t) ? '#7C3AED' : /dine-in|qr/i.test(t) ? '#0E7490' : /recheck/i.test(t) ? '#B45309' : '#475569';
  return `<h2 class="audh internal" id="nextq">📋 คิวร้านที่จะเปิดระบบถัดไป <small>${L.length} ร้าน${done ? ' · LIVE แล้ว ' + done : ''} · จาก ${esc(q.from || '')} · อัปเดต ${esc(q.updated || '')}</small></h2>
  <div class="card nqcard"><table class="nqt"><thead><tr><th>#</th><th>ร้าน</th><th>ต้องเตรียม</th><th>MIG</th><th>สถานะ</th></tr></thead><tbody>${L.map((x, i) => `<tr class="${x.live ? 'nqdone' : ''}"><td>${i + 1}</td><td><b>${esc(x.name)}</b></td>
    <td>${(x.tags || []).map(t => `<span class="nqtag" style="background:${tagC(t)}">${esc(t)}</span>`).join(' ') || '<span class="muted">-</span>'}</td><td class="muted">${esc(x.mig || '')}</td>
    <td>${x.live ? '✅ LIVE แล้ว' : x.appt ? '📅 นัดแล้ว ' + esc(x.appt) : '<span class="muted">รอนัด</span>'}</td></tr>`).join('')}</tbody></table></div>`;
}
const BUILD_ORDER = ['create-store', 'dinein-qr', 'table-reservation', 'own-delivery', 'first-connect', 'customer-db', 'connect-domain', 'final-check'];
const AMPAGES = [['creds', '🔑', 'All Credentials', 'Backend login · UK / USA / AUS', '#273B91'], ['customer', '🤝', 'For customer', 'All How-to clips · ส่งให้ร้านได้', '#0F766E'], ['internal', '🔒', 'Internal', 'All How-to clips · ทีมใช้ตั้งค่า', '#475569'],
  ['billing', '🚚', 'FIRST Delivery', 'Billing · Dashboard · Onboarding', '#9A3412'], ['building', '🏗️', 'Building Process', 'สร้างร้าน · โดเมน · QR · Delivery · ลูกค้า', '#6D28D9'], ['live', '🔴', 'LIVE Process', 'พาร้านเปิดระบบ Food Amigo ในสาย', '#B91C1C'], ['tools', '🧰', 'Tools', 'เวลาร้าน → เวลาไทย · Table QR CSV', '#0E7490']];
const pageOf = id => { if (id === 'live') return 'live'; const pg0 = [...AMIGO_DOCS, ...AMIGO_GUIDES].find(z => z.id === id && z.page); if (pg0) return pg0.page; if (id === 'first-delivery' || id === 'first-dashboard') return 'billing'; const x = [...AMIGO_DOCS, ...AMIGO_GUIDES].find(z => z.id === id); return x && x.aud === 'customer' ? 'customer' : 'internal'; };
export function mountGuides(el, getUrls, st = {}, getLib, share) {
  if (el && !el.__amsh) { el.__amsh = true; el.addEventListener('click', async e => { const b = e.target.closest('[data-amsh]'); if (!b) return;
    try { await navigator.clipboard.writeText(b.dataset.amsh); const o = b.dataset.lbl || (b.dataset.lbl = b.innerHTML); b.innerHTML = '✓ คัดลอกแล้ว'; b.classList.add('amcopied'); setTimeout(() => { b.innerHTML = o; b.classList.remove('amcopied'); }, 1500); } catch (err) { prompt('คัดลอก', b.dataset.amsh); } }); }
  const draw = () => {
    const audBar = g => { if (st.pub) return ''; const cust = g.aud === 'customer'; const manual = share && share.get(g.id); const u = g.yt || manual; const isYt = !!u && /youtu\.?be/.test(u); const src = isYt ? 'YouTube' : 'Drive';
      return `<div class="audbar ${cust ? 'cust' : 'int'}"><span class="audtag">${cust ? '🤝 FOR CUSTOMER · ส่งให้ร้านได้' : '🔒 INTERNAL · ทีมใช้ตั้งค่า ห้ามส่งให้ร้าน'}</span>
        ${u ? `<a class="btn s" href="${esc(u)}" target="_blank" rel="noopener">▶ เปิดใน ${src}${cust ? '' : ' (เฉพาะทีม)'}</a><button class="btn s ${cust ? 'p' : ''}" data-amsh="${esc(u)}">🔗 Copy ลิงก์${cust ? 'ส่งร้าน' : ' (ภายใน)'}${isYt ? ' (YouTube)' : ''}</button>`
          : `<span class="small">ยังไม่มีลิงก์</span>`}
        ${g.yt && manual ? `<a class="btn s" href="${esc(manual)}" target="_blank" rel="noopener" title="ลิงก์ Drive ที่ตั้งไว้เอง">Drive</a>` : ''}
        ${share && share.mgr ? `<button class="btn s" data-amshset="${esc(g.id)}">✏️ ${manual ? 'แก้' : 'ใส่'}ลิงก์ Drive</button>` : ''}</div>`; };
    const guide = g => { const mode = st[g.id] || 'video';
      const step = s => `<div class="amstep" id="amst-${g.id}-${s.n}"><div class="amnum">${s.n}</div><div class="ambody"><div class="amt">${esc(s.t)}</div><div class="amd">${esc(s.d)}</div>
        <div class="amen">${esc(s.en)} — ${esc(s.ed)}</div>
        <div class="amimgw"><img class="amimg" data-amimg="${esc(s.img)}" alt="" loading="lazy"><button class="btn s amjump" data-amjump="${g.id}" data-at="${s.at}">▶ ดูตรงนี้ในวิดีโอ (${Math.floor(s.at / 60)}:${String(Math.floor(s.at % 60)).padStart(2, '0')})</button></div></div></div>`;
      const doc = g.sections.map(sec => `<h3 class="amsec">${esc(sec.t)} <small>ขั้นที่ ${sec.from}–${sec.to}</small></h3>${g.steps.filter(x => x.n >= sec.from && x.n <= sec.to).map(step).join('')}`).join('');
      return `<div class="card amguide aud-${g.aud || 'internal'}" id="amg-${g.id}">${audBar(g)}<div class="row" style="align-items:center;gap:10px;flex-wrap:wrap"><h2 style="flex:1;margin:0">📘 ${esc(g.title)} <small>${esc(g.sub)} · ${g.steps.length} ขั้นตอน · วิดีโอ ${g.mins} นาที</small></h2>
        <div class="seg"><button class="${mode === 'video' ? 'on' : ''}" data-amode="${g.id}" data-v="video">🎬 วิดีโอ</button><button class="${mode === 'doc' ? 'on' : ''}" data-amode="${g.id}" data-v="doc">📄 เอกสาร</button></div>
        ${mode === 'doc' ? `<button class="btn s" data-amprint="${g.id}">🖨️ พิมพ์ / PDF</button>` : ''}</div>
        ${mode === 'video' ? `<video class="amvid" id="amv-${g.id}" data-amvid="${esc(g.video)}" controls controlsList="nodownload" disablePictureInPicture preload="metadata" playsinline></video>
          <div class="row" style="margin-top:6px;gap:8px;align-items:center"><button class="btn s p" data-amdl data-amdlname="${esc(g.title)}">⬇️ ดาวน์โหลด (ชื่อวิดีโอ)</button><span class="small muted">ชื่อไฟล์จะเป็น "${esc(g.title)}.mp4" พร้อมอัปขึ้น YouTube · ในวิดีโอมีคำอธิบายภาษาอังกฤษทุกขั้น</span></div>`
          : `<div class="amtoc">${g.sections.map(sec => `<a href="#" data-amto="${g.id}-${sec.from}">${esc(sec.t)}</a>`).join('')}</div>${doc}`}</div>`; };
    const docCard = d => { const lang = st['doc-' + d.id] || 'th';
      return `<div class="card amguide aud-${d.aud || 'internal'}" id="amg-${d.id}">${audBar(d)}<div class="row" style="align-items:center;gap:10px;flex-wrap:wrap"><h2 style="flex:1;margin:0">${d.icon} ${esc(d.title)} <small>${esc(d.sub)}</small></h2>
        ${d.img ? `<div class="seg"><button class="${lang === 'th' ? 'on' : ''}" data-amlang="${d.id}" data-v="th">ไทย</button><button class="${lang === 'en' ? 'on' : ''}" data-amlang="${d.id}" data-v="en">English</button></div>
        <a class="btn s" data-amopen="${esc(d.img[lang])}" href="#" target="_blank" rel="noopener">🔍 เปิดเต็มจอ / ดาวน์โหลด</a>` : ''}</div>
        ${d.callout ? `<div class="amcallout">${d.callout}</div>` : ''}
        ${d.video ? `<div class="amdocvid"><div class="small" style="margin:4px 0 6px"><b>🎬 ${esc(d.videoTitle || 'วิดีโอ')}</b>${d.guide ? ` · <a href="#" data-amto-guide="${esc(d.guide)}">📘 ดูแบบทีละขั้น (ภาษาไทย)</a>` : ''}</div>
          <video class="amvid" data-amvid="${esc(d.video)}" controls controlsList="nodownload" disablePictureInPicture preload="metadata" playsinline></video>
          <div class="row" style="margin-top:6px;gap:8px;align-items:center"><button class="btn s p" data-amdl data-amdlname="${esc(d.videoTitle || d.title || 'video')}">⬇️ ดาวน์โหลด (ชื่อวิดีโอ)</button><span class="small muted">ชื่อไฟล์จะเป็น "${esc(d.videoTitle || d.title || 'video')}.mp4"</span></div></div>` : ''}
        ${(() => { const exs = (d.extras || []).map((x, xi) => { const P = x.pages.map(p => Array.isArray(p) ? p : ['', p]); const k = 'ex-' + d.id + '-' + xi; const cur = Math.min(+(st[k] || 0), P.length - 1);
          const show = x.tabs ? [P[cur]] : P;
          return `<div class="amextra"><div class="row" style="align-items:center;gap:8px;flex-wrap:wrap;margin:16px 0 4px"><h3 class="amsec" style="flex:1;margin:0">${esc(x.title)} <small>เพิ่ม ${esc(x.added)}</small></h3>
            ${x.tabs ? '' : P.map((p, i) => `<a class="btn s" data-amopen="${esc(p[1])}" href="#" target="_blank" rel="noopener">🔍 หน้า ${i + 1} เต็มจอ / ดาวน์โหลด</a>`).join('')}</div>
            <div class="small muted" style="margin-bottom:6px">${esc(x.note)}</div>
            ${x.tabs ? `<div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:6px">${P.map((p, i) => `<button class="btn s ${i === cur ? 'p' : ''}" data-amex="${k}" data-i="${i}">${esc(p[0])}</button>`).join('')}
              <a class="btn s" data-amopen="${esc(P[cur][1])}" href="#" target="_blank" rel="noopener">🔍 เต็มจอ / ดาวน์โหลด</a></div>` : ''}
            ${show.map(p => `<div class="amdoc"><img data-amimg="${esc(p[1])}" alt="${esc(p[0] || x.title)}" loading="lazy"></div>`).join('')}</div>`; });
          const nf = d.extrasFirst || 0; const main = !d.img ? '' : `${nf ? `<h3 class="amsec" style="margin:16px 0 4px">${esc(d.title)}</h3>` : ''}<div class="amdoc"><img data-amimg="${esc(d.img[lang])}" alt="${esc(d.title)}" loading="lazy"></div>`;
          return exs.slice(0, nf).join('') + main + exs.slice(nf).join(''); })()}</div>`; };
    const libCard = () => { if (!getLib) return '';
      const D = st.libData; const q = (st.libQ || '').toLowerCase().trim(); const lv = st.libLv || '';
      if (!D) return `<div class="card amguide" id="amlib"><h2>🎬 Food Amigo Video Library</h2><p class="muted">${st.libErr ? 'โหลดไม่ได้: ' + esc(st.libErr) : 'กำลังโหลดรายการวิดีโอจาก Food Amigo…'}</p></div>`;
      const rows = D.rows.filter(r => (!lv || r.level === lv) && (!q || (r.id + ' ' + r.title + ' ' + r.covers + ' ' + r.module).toLowerCase().includes(q)));
      const mods = [...new Set(rows.map(r => r.module || 'อื่นๆ'))]; const ready = D.rows.filter(r => r.url).length;
      const row = r => { const open = st.libOpen === r.id; const emb = vimeoEmbed(r.url); const L = LV[r.level] || [r.level, ''];
        return `<div class="vlrow ${open ? 'on' : ''}"><div class="vlmain"><span class="vlid">${esc(r.id)}</span><div class="vltx"><b>${esc(r.title)}</b>${r.level ? ` <span class="vllv ${L[1]}">${esc(L[0])}</span>` : ''}<div class="small muted">${esc(r.covers)}</div></div>
          ${r.url ? `<button class="btn s ${open ? '' : 'p'}" data-vlplay="${esc(r.id)}">${open ? '✕ ปิด' : '▶ ดู'}</button><a class="btn s" href="${esc(r.url)}" target="_blank" rel="noopener" title="เปิดใน Vimeo">↗</a>` : `<span class="small muted">${esc(r.status || 'ยังไม่มีวิดีโอ')}</span>`}</div>
          ${open && emb ? `<div class="vlplayer"><iframe src="${esc(emb)}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>` : ''}</div>`; };
      return `<div class="card amguide" id="amlib"><div class="row" style="align-items:center;gap:8px;flex-wrap:wrap"><h2 style="flex:1;margin:0">🎬 Food Amigo Video Library <small>${ready} วิดีโอ · อัปเดตอัตโนมัติจากชีตของ Food Amigo · ดึงล่าสุด ${esc(new Date(D.at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }))}</small></h2>${D.sheet ? `<a class="btn s" href="${esc(D.sheet)}" target="_blank" rel="noopener" title="ชีตต้นแบบของ Food Amigo — เปิดแล้ว File › Make a copy เพื่อส่งต่อ">📊 Google Sheet ต้นแบบ</a><button class="btn s" type="button" data-amsh="${esc(D.sheet)}">📋 คัดลอกลิงก์ชีต</button>` : ''}
          <input id="vlq" placeholder="🔎 ค้นหา เช่น printer, modifiers, domain, M3-04" value="${esc(st.libQ || '')}" style="width:300px"></div>
        <div class="vllvs">${[['', 'ทั้งหมด'], ['Core', '⭐ Core'], ['Good to know', '💡 Good to know'], ['Deep dive', '🔬 Deep dive']].map(([k, t]) => `<button class="btn s ${lv === k ? 'p' : ''}" data-vllv="${esc(k)}">${t}</button>`).join('')}
          <span class="small muted">มือใหม่: ดู M1-01 ก่อน แล้วดู M2 ทั้งหมด · บอก Food Amigo ด้วยรหัส เช่น M3-04</span></div>
        ${mods.length ? mods.map(m => `<details class="vlmod" ${q || lv || st.libOpenMod === m ? 'open' : ''} data-vlmod="${esc(m)}"><summary><b>${esc(m)}</b> <span class="small muted">${rows.filter(r => (r.module || 'อื่นๆ') === m).length} วิดีโอ</span></summary>${rows.filter(r => (r.module || 'อื่นๆ') === m).map(row).join('')}</details>`).join('')
          : '<p class="muted">ไม่พบวิดีโอที่ค้นหา</p>'}</div>`; };
    const qn = x => String(x || '').toLowerCase().normalize('NFC'); const qw = qn(st.q).split(/\s+/).filter(Boolean);
    const hay = x => qn([x.title, x.sub, x.note, x.videoTitle, ...(x.extras || []).map(e => e.title + ' ' + e.note), ...(x.steps || []).map(z => [z.t, z.d, z.en, z.ed].join(' '))].join(' '));
    const hit = x => !qw.length || qw.every(w => hay(x).includes(w));
    const stepHits = x => !qw.length ? [] : (x.steps || []).filter(z => qw.every(w => qn([z.t, z.d, z.en, z.ed].join(' ')).includes(w)));
    const af = st.pub ? 'customer' : (st.aud || ''); const pick = a => x => ((x.aud || 'internal') === a || (x.also || []).includes(a)) && hit(x);
    const grp = (a, t, d) => { const L = [...AMIGO_DOCS.filter(x => x.id !== 'first-delivery').filter(pick(a)).map(docCard), ...AMIGO_GUIDES.filter(pick(a)).map(guide)]; return L.length && (!af || af === a) ? `<h2 class="audh ${a}">${t} <small>${d}</small></h2>` + L.join('') : ''; };
    const firstGroup = () => { const fd = AMIGO_DOCS.find(x => x.id === 'first-delivery'); const cur = Math.min(+(st['bill-tab'] || 0), BILL_PAGES.length - 1); const B = BILL_PAGES[cur];
      const nest = fd ? docCard(fd).replace('class="card amguide', 'class="amguide amnest').replace(/<a class="btn s" data-amopen="[^"]*" href="#" target="_blank" rel="noopener">🔍[^<]*<\/a>/g, '') : '';
      return `<div class="card amguide aud-internal" id="amg-billing"><div class="row" style="align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px"><h2 style="flex:1;margin:0">🚚 FIRST Delivery × Food Amigos <small>วิธีเก็บค่าส่ง · Flow ใหม่ (เปิด FIRST ให้ร้าน) · ราคาค่าส่ง</small></h2>
          <button class="btn s p" data-amdlall="1">⬇️ ดาวน์โหลดทุกหน้า (PDF ไฟล์เดียว)</button></div>
        <a class="amfirst" href="https://dispatch.firstdelivery.com/merchants" target="_blank" rel="noopener"><span class="ic">🚚</span><span><b>FIRST Dispatch</b><small>ดู Tracking คนขับ · ข้อมูลร้าน (Merchants) · Refund</small></span><span class="go">เปิด ↗</span></a>
        <div class="audbar int"><span class="audtag">🔒 INTERNAL · ข้อมูลภายใน ห้ามส่งให้ร้าน</span><span class="small muted">กดที่รูปเพื่อดูเต็มจอ</span></div>
        <div class="amextra fdpay"><h3 class="amsec" style="margin:8px 0 4px">💳 วิธีเก็บค่าส่ง FIRST แบบใหม่ <small>อัปเดต 24 ธ.ค. 2026 · ใช้แทน Billing flow เดิม</small></h3>
          <ol class="fdl">
            <li>ลูกค้าสั่ง <b>Delivery</b> และจ่ายออนไลน์ → Stripe ตัดเงินลูกค้า<b>ยอดเต็ม</b> (อาหาร + Delivery fee + ทิป + ภาษี)</li>
            <li>ตอนตัดเงิน Stripe <b>หักค่าส่ง (Delivery fee) ออกให้ทันที</b> ขึ้นเป็นรายการ <b>"Local For You fee"</b> ใน Payment breakdown ของออเดอร์นั้น — เงินส่วนนี้เข้า LFY</li>
            <li>ยอดที่เหลือ (Estimated net amount) เป็นของร้าน และไปรวมใน <b>payout ปกติ</b> ของร้าน</li>
            <li>✅ <b>ไม่ต้อง</b>เรียกเก็บค่าส่งจากร้านแยก และ<b>ไม่ต้อง</b>หักจาก payout เองอีกแล้ว</li></ol>
          <div class="amdoc" style="max-width:980px;margin:6px 0"><img data-amimg="amigo/first-delivery/pay/flow-th-v2.jpg" alt="เงินค่าส่ง 1 ออเดอร์ Delivery ไปไหน (ตัวอย่างจริง)" loading="lazy"></div>
          <div class="small"><b>เช็กยังไง:</b> Stripe › Transactions › เปิดรายการ › Payment breakdown ต้องมี <b>Local For You fee</b> = Delivery fee ของออเดอร์ (ดูได้ที่ Food Amigo › Sales › Orders › Order details › Price info)</div>
          <details class="small" style="margin-top:8px"><summary class="muted">📁 เอกสาร Billing flow เดิม (21 ธ.ค. · เลิกใช้แล้ว)</summary>
          <div class="row" style="gap:6px;flex-wrap:wrap;margin:6px 0">${BILL_PAGES.map((p, i) => `<button class="btn s ${i === cur ? 'p' : ''}" data-amex="bill-tab" data-i="${i}">${esc(p[0])}</button>`).join('')}</div>
          <div class="small muted" style="margin-bottom:6px">⚠️ แบบเดิม — ตอนนี้ใช้วิธีด้านบนแทน</div>
          <div class="amdoc"><img data-amimg="${esc(B[1])}" alt="${esc(B[0])}" loading="lazy"></div></details></div>
        ${fdFlow()}${nest}</div>`; };
    // every image on the Billing page, in page order, for the one-file PDF download
    /* 🚚 FIRST × Food Amigos — new flow (24 Dec 2026), from the connect video, with screenshots */
    const fdFlow = () => { const sh = (i, cap) => `<figure class="fdshot"><img data-amimg="${FD_SHOTS[i]}" alt="${esc(cap)}" loading="lazy"><figcaption>${esc(cap)}</figcaption></figure>`;
      const box = (who, t, d, shots) => `<div class="fdstep ${who}"><div class="fdwho">${who === 'lfy' ? 'LFY ทำ' : who === 'fa' ? 'ระบบ Food Amigo / FIRST ทำเอง' : 'Stripe ทำเอง'}</div><b>${t}</b><div class="small">${d}</div>${shots ? `<div class="fdshots">${shots}</div>` : ''}</div>`;
      return `<div class="amextra fdflow"><h3 class="amsec" style="margin:14px 0 4px">🚚 FIRST Delivery × Food Amigos — Flow ใหม่ <small>อัปเดต 24 ธ.ค. 2026 · ตามคลิป How to connect FIRST Delivery · ใช้แทน Flow เดิมทั้งหมด</small></h3>
        <div class="small muted" style="margin-bottom:6px">ไม่ต้องสร้าง Merchant ใน FIRST dashboard · ไม่ต้องส่ง API key ให้ใคร · บัญชี FIRST ของ LFY เชื่อมกับ Food Amigo ไว้แล้ว (หน้า Brands ขึ้น FIRST <b>Connected</b>) · กดที่รูปเพื่อดูเต็มจอ</div>
        <div class="fdsec">① เปิด FIRST ให้ร้าน <span class="muted small">ทำทุกร้าน · ใน restaurant.orders-portal.com</span></div>
        ${box('lfy', '1. เลือกร้าน', 'กดช่อง Search restaurant ซ้ายบน › เลือกร้าน · ในหน้า Brands คอลัมน์ FIRST ของร้านยังเป็น <b>Off</b>', sh(0, 'ซ้ายบน: เลือกร้าน · Brands: ร้านยังเป็น Off'))}
        ${box('lfy', '2. Delivery mode: FIRST', 'เมนูซ้าย Order settings › Order Methods › แท็บ Delivery · เลือก <b>External drivers fleet (FIRST)</b> · เปิดสวิตช์ FIRST · Save › Confirm', sh(1, 'External drivers fleet (FIRST) + เปิด FIRST'))}
        ${box('fa', '3. รอจนขึ้น Ready', 'ขึ้น Setting up at FIRST แล้วรอสักครู่จนขึ้น <b>"Ready. FIRST couriers deliver this location\'s orders."</b>', sh(2, 'Setting up at FIRST → Ready'))}
        <div class="fdsec">② โซนส่ง <span class="muted small">ร้านที่ใช้ FIRST เหลือโซนเดียว</span></div>
        ${box('lfy', '4–5. ลบโซนส่งเดิม', 'Delivery zones: ลบโซนเดิมให้หมด (ถังขยะ › Confirm) · ถ้ายังไม่เห็นโซน External delivery ให้ปิดแล้วเปิด FIRST ใหม่ แล้ว Save')}
        ${box('fa', '6. โซน External delivery', 'ระบบสร้างโซนให้ (วงกลม 5 km) · เช็ก Fee paid by restaurant <b>0</b> · Minimum order <b>20</b> · Maximum order <b>750</b> · Save', sh(5, 'โซน External delivery วงกลม 5 km · ค่า 0 · 20 · 750'))}
        ${box('lfy', '7. เช็กผล', 'เมนูซ้าย Brands › ร้านขึ้น <b>Ready</b> · Order Methods › Delivery ขึ้น Ready', sh(6, 'Brands: ร้านขึ้น Ready'))}
        <div class="fdsec">③ มีออเดอร์ Delivery</div>
        <div class="small" style="margin:0 0 6px">ลูกค้าสั่ง → ร้านรับออเดอร์ → FIRST หาคนขับให้เอง · ดูสถานะได้ใน Food Amigo › Sales › Orders › Order details (Finding a courier → … → Delivered) · ดู Tracking คนขับที่ปุ่ม FIRST Dispatch ด้านบน</div>
        <div class="fdsec" id="fdpay4">④ เก็บเงินค่าส่ง</div>
        <div class="small" style="margin:0 0 6px">Stripe หัก Delivery fee เป็น <b>Local For You fee</b> ให้ทันทีตอนตัดเงินลูกค้า · ยอดที่เหลือเข้า payout ของร้าน · ไม่ต้องเก็บค่าส่งจากร้านแยก — ดูรูป flow เงินพร้อมหลักฐานจริงในกล่อง 💳 ด้านบน</div>
      </div>`; };
    const billAll = () => { const fd = AMIGO_DOCS.find(x => x.id === 'first-delivery'); const L = BILL_PAGES.map(p => p[1]); if (!fd) return L;
      const ex = (fd.extras || []).map(x => x.pages.map(p => Array.isArray(p) ? p[1] : p)); const nf = fd.extrasFirst || 0;
      FD_SHOTS.filter((x, i) => i !== 3 && i !== 4).forEach(x => L.push(x)); L.unshift('amigo/first-delivery/pay/flow-th-v2.jpg'); ex.slice(0, nf).forEach(a => L.push(...a)); if (fd.img) L.push(fd.img.th, fd.img.en); ex.slice(nf).forEach(a => L.push(...a)); return L; };
    /* 🍽️ stores already on Food Amigo — names only, no Visitor password needed */
    const FA_CC = [['AUS', '🇦🇺'], ['NZ', '🇳🇿'], ['UK', '🇬🇧'], ['USA', '🇺🇸'], ['Other', '🌐']];
    const storesCard = () => { const S0 = st.faS; const can = !!(share && share.stores && share.stores.add), canDel = !!(share && share.stores && share.stores.del); const q = (st.faQ || '').toLowerCase();
      if (!S0 && share && share.stores && !st.faLoading) { st.faLoading = true; share.stores.list().then(r => { st.faS = r || []; }).catch(e => { st.faS = []; st.faErr = e.message || String(e); }).finally(() => { st.faLoading = false; draw(); }); }
      const L = (S0 || []).filter(x => !q || (x.name + ' ' + (x.note || '')).toLowerCase().includes(q));
      const grp = FA_CC.map(([c, f]) => { const g = L.filter(x => (x.country || 'Other') === c); if (!g.length) return ''; return `<div class="fasg"><div class="fash">${f} ${c} <span class="muted">(${g.length})</span></div><div class="fasl">${g.map(x => `<span class="fas" title="${esc((x.note ? x.note + ' · ' : '') + 'เพิ่มเมื่อ ' + String(x.created_at || '').slice(0, 10) + (x.created_by ? ' โดย ' + x.created_by : ''))}">${esc(x.name)}${x.note ? ` <small>· ${esc(x.note)}</small>` : ''}${canDel ? `<button class="fasx" data-fasdel="${x.id}" title="ลบ">×</button>` : ''}</span>`).join('')}</div></div>`; }).join('');
      return `<div class="card amguide" id="amfas"><div class="row" style="align-items:center;gap:8px;flex-wrap:wrap"><h2 style="flex:1;margin:0">🍽️ ร้านที่ใช้ Food Amigo แล้ว <small>${S0 ? S0.length + ' ร้าน' : 'กำลังโหลด…'} · เห็นได้เลย ไม่ต้องใส่รหัส</small></h2>
          <input id="fasq" type="search" placeholder="🔎 ค้นชื่อร้าน" value="${esc(st.faQ || '')}" style="max-width:220px"></div>
        ${S0 && !S0.length && !st.faErr ? '<p class="muted small" style="margin:8px 0 0">ยังไม่มีรายชื่อ — เพิ่มร้านแรกด้านล่าง</p>' : ''}${st.faErr ? `<p class="small" style="color:#B91C1C">${esc(st.faErr)}</p>` : ''}
        ${grp || (S0 && S0.length ? '<p class="muted small">ไม่เจอร้านที่ค้น</p>' : '')}
        ${can ? `<details class="fasadd" ${st.faOpen ? 'open' : ''}><summary>➕ เพิ่มร้าน (ทีละร้าน หรือวางหลายชื่อทีเดียว 1 บรรทัด = 1 ร้าน)</summary>
          <div class="row" style="gap:8px;flex-wrap:wrap;align-items:flex-start;margin-top:8px"><textarea id="fasn" rows="3" placeholder="ชื่อร้าน เช่น&#10;Ghin Thai Restaurant&#10;Bangkok Place by Kami" style="flex:2;min-width:240px"></textarea>
          <div style="display:flex;flex-direction:column;gap:6px;flex:1;min-width:180px"><select id="fasc">${FA_CC.map(([c, f]) => `<option value="${c}" ${c === (st.faC || 'AUS') ? 'selected' : ''}>${f} ${c}</option>`).join('')}</select><input id="fasnote" placeholder="โน้ต (ไม่บังคับ) เช่น LIVE 22 Dec"><button class="btn p" data-fasadd="1">➕ เพิ่ม</button></div></div></details>` : (S0 ? '<p class="small muted" style="margin:8px 0 0">ดูได้อย่างเดียว · เพิ่มร้านได้จากบัญชีทีมใน Migration Tracker</p>' : '')}${can && !canDel ? '<p class="small muted" style="margin:6px 0 0">ทีมเพิ่มร้านได้ · ลบได้เฉพาะ Manager (ใส่ผิด แจ้ง Manager ให้ลบ)</p>' : ''}</div>`; };
    const credsCard = () => { const CA = st.creds; const isGF = c => /^GloriaFood/i.test(c.country || ''); const C = CA ? CA.filter(c => !isGF(c)) : CA; const GF = CA ? CA.filter(isGF) : []; const line = c => `${c.flag || ''} ${c.country}\nURL: ${c.url}\nEmail: ${c.email}\nPassword: ${c.password}`;
      if (!C) return `<div class="card amguide aud-internal" id="amcreds"><h2>🔑 All Credentials <small>Food Amigos restaurant backend · admin login แยกตามประเทศ</small></h2>
        <div class="audbar int"><span class="audtag">🔒 ล็อกไว้ · ใส่รหัสของบัญชี Visitor เพื่อดู</span></div>
        <form class="credlock" data-amcunlock="1"><input type="password" name="pw" placeholder="รหัส Visitor" autocomplete="off" required><button class="btn p" ${st.credLoading ? 'disabled' : ''}>${st.credLoading ? 'กำลังตรวจ…' : '🔓 ดูรหัส'}</button></form>
        ${st.credErr ? `<p class="small" style="color:#B91C1C;margin:6px 0 0">${esc(st.credErr)}</p>` : '<p class="small muted" style="margin:6px 0 0">รหัสเดียวกับที่ใช้ login บัญชี Visitor · ขอได้จาก Manager (Team &amp; Logins)</p>'}</div>`;
      const sh = !!st.credShow; const mask = v => sh ? esc(v) : '•'.repeat(10);
      return `<div class="card amguide aud-internal" id="amcreds"><div class="row" style="align-items:center;gap:8px;flex-wrap:wrap"><h2 style="flex:1;margin:0">🔑 All Credentials <small>Food Amigos restaurant backend · admin login แยกตามประเทศ + FIRST Delivery</small></h2>
          <button class="btn s" data-amclock="1">🔒 ล็อก</button><button class="btn s" data-amcshow="1">${sh ? '🙈 ซ่อนรหัส' : '👁 แสดงรหัส'}</button>${C.length ? `<button class="btn s p" data-amsh="${esc((C[0] ? 'URL: ' + C[0].url + '\n\n' : '') + C.map(c => `${c.flag || ''} ${c.country}${C[0] && c.url !== C[0].url ? '\nURL: ' + c.url : ''}\nEmail: ${c.email}\nPassword: ${c.password}`).join('\n\n'))}">📋 Copy ทั้งหมด (${C.length})</button>` : ''}</div>
        <div class="audbar int"><span class="audtag">🔒 INTERNAL · ห้ามส่งให้ร้าน / ห้ามโพสต์ใน channel ที่มีคนนอก</span></div>
        ${C.length ? '' : '<p class="muted">ยังไม่มีข้อมูล หรือบัญชีนี้ไม่มีสิทธิ์ดู</p>'}
        <div class="credgrid">${C.map(c => `<div class="credc"><div class="row" style="align-items:center;gap:8px"><h3 style="flex:1;margin:0">${c.flag || ''} ${esc(c.country)}</h3><button class="btn s" data-amside="${C.indexOf(c)}" title="เปิดเว็บทางซ้าย + กล่อง Email/Password เล็กๆ ทางขวา">🪟 เปิดคู่กัน</button><button class="btn s p" data-amsh="${esc(line(c))}">📋 Copy ทั้งชุด</button></div>
            <div class="credr"><span class="credl">URL</span><a class="credv" href="${esc(c.url)}" target="_blank" rel="noopener" data-amside="${C.indexOf(c)}">${esc(c.url.replace(/^https:\/\//, ''))}</a><button class="btn s" data-amsh="${esc(c.url)}">📋</button></div>
            <div class="credr"><span class="credl">Email</span><code class="credv">${esc(c.email)}</code><button class="btn s" data-amsh="${esc(c.email)}">📋 Email</button></div>
            <div class="credr"><span class="credl">Password</span><code class="credv">${mask(c.password)}</code><button class="btn s" data-amsh="${esc(c.password)}">📋 Password</button></div></div>`).join('')}</div>
        ${GF.length ? `<div class="credc" style="margin-top:12px"><div class="row" style="align-items:center;gap:8px"><h3 style="flex:1;margin:0">🍽️ GloriaFood · ระบบเก่า (OLD admin)</h3><button class="btn s p" data-amsh="${esc(GF.map(c => `${c.flag || ''} ${c.country.replace(/^GloriaFood\s*·\s*/i, '')}\nEmail: ${c.email}\nPassword: ${c.password}`).join('\n\n'))}">📋 Copy ทั้งชุด</button></div>
          ${GF.map(c => `<div style="border-top:1px solid #E5E7EB;padding-top:6px;margin-top:6px"><b>${c.flag || ''} ${esc(c.country.replace(/^GloriaFood\s*·\s*/i, ''))}</b>
            <div class="credr"><span class="credl">Email</span><code class="credv">${esc(c.email)}</code><button class="btn s" data-amsh="${esc(c.email)}">📋 Email</button></div>
            <div class="credr"><span class="credl">Password</span><code class="credv">${mask(c.password)}</code><button class="btn s" data-amsh="${esc(c.password)}">📋 Password</button></div></div>`).join('')}</div>` : ''}
        <div class="small muted" style="margin-top:8px">ข้อมูลเก็บในฐานข้อมูลส่วนตัว (ไม่อยู่ในโค้ด) · ต้องใส่รหัส Visitor ทุกครั้งถึงจะเห็น · ทุกครั้งที่ปลดล็อกถูกบันทึกใน Log การเข้าใช้</div></div>`; };
    const allHits = [...AMIGO_DOCS, ...AMIGO_GUIDES].filter(x => (!st.pub || x.aud === 'customer') && hit(x));
    const results = qw.length ? `<div class="card amres"><b>🔎 พบ ${allHits.length} หัวข้อ</b> สำหรับ “${esc(st.q)}”${allHits.length ? '' : ' — ลองคำอื่น เช่น printer, busy, domain, delivery, Stripe, เมนู'}
        ${allHits.map(x => { const sh = stepHits(x).slice(0, 6); return `<div class="amrow"><a href="#" data-amto-guide="${esc(x.id)}">${x.steps ? '📘' : x.icon || '📑'} <b>${esc(x.title)}</b></a> <span class="audmini ${x.aud === 'customer' ? 'c' : 'i'}">${x.aud === 'customer' ? '🤝 customer' : '🔒 internal'}</span>
          ${sh.map(z => `<button class="btn s" data-amhit="${esc(x.id)}" data-n="${z.n}">ขั้นที่ ${z.n}: ${esc(z.t)}</button>`).join('')}</div>`; }).join('')}</div>` : '';
    const SEARCH = `<div class="card amsearch"><input id="amq" type="search" placeholder="🔎 ค้นหาหัวข้อ / ขั้นตอน เช่น printer, busy mode, domain, ใบเสร็จ, Stripe" value="${esc(st.q || '')}" autocomplete="off"></div>`;
    if (st.pub) { el.innerHTML = SEARCH + results + AMIGO_GUIDES.filter(pick('customer')).map(guide).join(''); }
    else { const pg = st.page || AMPAGES[0][0]; if (share && share.onPage && st.logPg !== pg) { st.logPg = pg; try { share.onPage(pg); } catch { } } const notF = x => x.id !== 'first-delivery' && x.id !== 'first-dashboard' && !x.page;
      const list = a => [...AMIGO_DOCS.filter(notF).filter(pick(a)).map(docCard), ...AMIGO_GUIDES.filter(notF).filter(pick(a)).map(guide)].join('') || `<div class="card"><p class="muted">ไม่มีหัวข้อที่ตรงกับคำค้น</p></div>`;
      const body = pg === 'customer' ? `<h2 class="audh customer">🤝 All How-to Clips · For customer <small>ส่งให้ร้านได้ · ใช้ปุ่ม 🔗 Copy ลิงก์ส่งร้าน (ลิงก์ Google Drive)</small></h2>` + custMsgCard(share, st) + list('customer')
        : pg === 'internal' ? `<h2 class="audh internal">🔒 All How-to Clips · Internal <small>ขั้นตอนที่ทีมใช้ตั้งค่าร้าน · ห้ามส่งให้ร้าน</small></h2>` + list('internal') + (qw.length ? '' : libCard() + (!AMIGO_SOON.length ? '' : `<div class="card"><h2>🗂️ คู่มือที่กำลังเตรียม <small>จะเพิ่มในหน้านี้เร็วๆ นี้</small></h2><div class="amsoon">${AMIGO_SOON.map(t => `<span>⏳ ${esc(t)}</span>`).join('')}</div></div>`))
        : pg === 'building' ? upgMsgCard(st, share) + `<h2 class="audh internal">🏗️ Building Process <small>เตรียมร้านก่อน LIVE · ภายใน ห้ามส่งให้ร้าน</small></h2>` + (AMIGO_GUIDES.filter(x => x.page === 'building' || (x.also || []).includes('building')).sort((x, y) => BUILD_ORDER.indexOf(x.id) - BUILD_ORDER.indexOf(y.id)).map(guide).join('') || '<div class="card muted">ยังไม่มีหัวข้อ</div>') + nextQueueCard(share) : pg === 'live' ? faLiveCard(share) + `<h2 class="audh internal" id="fal-clips">🎬 คลิปที่ใช้ระหว่าง LIVE <small>ภายใน · ห้ามส่งให้ร้าน</small></h2>` + AMIGO_GUIDES.filter(x => x.page === 'live' || (x.also || []).includes('live')).sort((x, y) => LIVE_ORDER.indexOf(x.id) - LIVE_ORDER.indexOf(y.id)).map(guide).join('') : pg === 'tools' ? `<h2 class="audh internal">🧰 Tools <small>โยน screenshot แล้วได้ไฟล์ · ภายใน</small></h2><div id="amtz"></div><div id="amtqr"></div>` : pg === 'billing' ? firstGroup() + AMIGO_GUIDES.filter(x => x.id === 'first-connect').concat(AMIGO_GUIDES.filter(x => x.id === 'first-dashboard' || (x.id !== 'first-connect' && (x.also || []).includes('billing')))).map(guide).join('') : storesCard() + credsCard();
      const cnt = { customer: AMIGO_GUIDES.filter(x => x.aud === 'customer').length + AMIGO_DOCS.filter(x => x.aud === 'customer').length, internal: AMIGO_GUIDES.filter(notF).filter(x => (x.aud || 'internal') === 'internal' || (x.also || []).includes('internal')).length + AMIGO_DOCS.filter(notF).filter(x => (x.aud || 'internal') === 'internal').length };
      const nav = AMPAGES.map(([k, ic, t, d, c]) => `<a href="#" data-ampage="${k}" class="${pg === k ? 'on' : ''}" style="--tc:${c}"><b>${ic} ${esc(t)}${cnt[k] != null ? ` · ${cnt[k]}` : ''}</b><span>${esc(d)}</span></a>`).join('');
      el.innerHTML = `<div class="amgrid"><nav class="amside">${nav}</nav><div class="amcol">${SEARCH}${results}${body}</div></div>`; if (pg === 'tools') { mountTzTool(el.querySelector('#amtz')); mountTableQr(el.querySelector('#amtqr'), { getUrls, recorderTables: share && share.recorderTables, recorderDine: share && share.recorderDine }); } }
    el.querySelectorAll('[data-uphon]').forEach(b => b.onclick = () => { st.upHon = b.dataset.uphon; const y = window.scrollY; draw(); window.scrollTo(0, y); });
    el.querySelectorAll('[data-uplang]').forEach(b => b.onclick = () => { st.upLang = b.dataset.uplang; const y = window.scrollY; draw(); window.scrollTo(0, y); });
    const rdraw = () => { const y = window.scrollY; draw(); window.scrollTo(0, y); };
    el.querySelectorAll('[data-uptpledit]').forEach(b => b.onclick = () => { st.upEdit = b.dataset.uptpledit; rdraw(); });
    el.querySelectorAll('[data-uptplcancel]').forEach(b => b.onclick = () => { st.upEdit = null; rdraw(); });
    el.querySelectorAll('[data-uptplsave]').forEach(b => b.onclick = async () => { const ta = el.querySelector('#uptpl'); if (!ta || !share || !share.saveTpl) return; const ok = await share.saveTpl('upg_' + b.dataset.uptplsave, ta.value); if (ok) { st.upEdit = null; rdraw(); } });
    el.querySelectorAll('[data-uptplreset]').forEach(b => b.onclick = async () => { if (!share || !share.delTpl) return; if (!confirm('คืนค่าข้อความเริ่มต้น?')) return; const ok = await share.delTpl('upg_' + b.dataset.uptplreset); if (ok) { st.upEdit = null; rdraw(); } });
    el.querySelectorAll('[data-cmtpledit]').forEach(b => b.onclick = () => { st.cmEdit = b.dataset.cmtpledit; rdraw(); });
    el.querySelectorAll('[data-cmtplcancel]').forEach(b => b.onclick = () => { st.cmEdit = null; rdraw(); });
    el.querySelectorAll('[data-cmtplsave]').forEach(b => b.onclick = async () => { const ta = el.querySelector('#cmtpl'); if (!ta || !share || !share.saveTpl) return; const ok = await share.saveTpl('cust_' + b.dataset.cmtplsave, ta.value); if (ok) { st.cmEdit = null; rdraw(); } });
    el.querySelectorAll('[data-cmtplreset]').forEach(b => b.onclick = async () => { if (!share || !share.delTpl) return; if (!confirm('คืนค่าข้อความเริ่มต้น?')) return; const ok = await share.delTpl('cust_' + b.dataset.cmtplreset); if (ok) { st.cmEdit = null; rdraw(); } });
    { const ids = ['upcontact', 'upstore', 'upsender', 'upsite', 'upemail']; ids.forEach(id => { const n = el.querySelector('#' + id); if (n) n.oninput = () => { st[id] = n.value; const t = upgMsgText(st, st.upLang || 'th', share); const ta = el.querySelector('#uptext'); if (ta) ta.value = t; el.querySelectorAll('[data-upcopy]').forEach(b => b.dataset.amsh = t); }; }); }
    el.querySelectorAll('[data-cmlang]').forEach(b => b.onclick = () => { st.custLang = b.dataset.cmlang; const y = window.scrollY; draw(); window.scrollTo(0, y); });
    { const n = el.querySelector('#cmname'); if (n) n.oninput = () => { st.custName = n.value; const t = custMsgText(share, n.value, st.custLang || 'en'); const ta = el.querySelector('#cmtext'); if (ta) ta.value = t; el.querySelectorAll('[data-cmcopy]').forEach(b => b.dataset.amsh = t); const m = custEmailText(share, n.value); el.querySelectorAll('[data-cmmail]').forEach(b => b.dataset.amsh = m); const g = el.querySelector('#cmgmail'); if (g) g.href = 'https://mail.google.com/mail/?view=cm&fs=1&su=' + encodeURIComponent(CUST_SUBJ) + '&body=' + encodeURIComponent(m); }; }
    const els = [...el.querySelectorAll('[data-amimg],[data-amvid],[data-amopen]')];
    getUrls([...new Set(els.map(e => e.dataset.amimg || e.dataset.amvid || e.dataset.amopen))]).then(U => els.forEach(e => { const u = U[e.dataset.amimg || e.dataset.amvid || e.dataset.amopen]; if (!u) return; if (e.tagName === 'A') { e.href = u; return; }
      if (e.tagName === 'IMG') { e.src = u; e.onclick = () => window.open(u, '_blank'); } else e.src = u; })).catch(() => { });
    /* download a clip with the video's TITLE as the file name (for uploading to YouTube) */
    el.querySelectorAll('[data-amdl]').forEach(b => { const orig = b.innerHTML; b.onclick = async () => {
      const vid = (b.closest('.amguide, .amdocvid') || b.parentElement.parentElement).querySelector('video.amvid'); const src = vid && vid.getAttribute('src');
      if (!src) { alert('วิดีโอยังโหลดไม่เสร็จ รอสักครู่แล้วลองใหม่'); return; }
      const name = (b.dataset.amdlname || 'video').replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim() + '.mp4';
      b.disabled = true; b.innerHTML = '⏳ กำลังเตรียมไฟล์...';
      try { const r = await fetch(src); const blob = await r.blob(); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000); b.innerHTML = '✅ ดาวน์โหลดแล้ว'; }
      catch (err) { b.innerHTML = orig; alert('ดาวน์โหลดไม่สำเร็จ ลองใหม่อีกครั้ง'); return; }
      finally { b.disabled = false; setTimeout(() => { b.innerHTML = orig; }, 2500); } }; });
    const vq = el.querySelector('#vlq'); if (vq) vq.oninput = e => { st.libQ = e.target.value; const pos = e.target.selectionStart; const y = window.scrollY; draw(); window.scrollTo(0, y); const n = el.querySelector('#vlq'); n.focus(); n.setSelectionRange(pos, pos); };
    el.querySelectorAll('[data-vllv]').forEach(b => b.onclick = () => { st.libLv = b.dataset.vllv; const y = window.scrollY; draw(); window.scrollTo(0, y); });
    el.querySelectorAll('[data-vlplay]').forEach(b => b.onclick = () => { const id = b.dataset.vlplay; st.libOpen = st.libOpen === id ? null : id; const d = b.closest('details'); if (d) st.libOpenMod = d.dataset.vlmod; const y = window.scrollY; draw(); window.scrollTo(0, y); });
    el.querySelectorAll('details[data-vlmod]').forEach(d => d.addEventListener('toggle', () => { if (d.open) st.libOpenMod = d.dataset.vlmod; }));
    const q = el.querySelector('#amq'); let qt;
    if (q) { if (st.qf) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); st.qf = false; }
      q.oninput = () => { clearTimeout(qt); qt = setTimeout(() => { st.q = q.value; st.qf = true; draw(); }, 250); }; }
    el.querySelectorAll('[data-amhit]').forEach(b => b.onclick = () => { const id = b.dataset.amhit, n = b.dataset.n; st[id] = 'doc'; if (!st.pub) st.page = pageOf(id); draw();
      const t = document.getElementById(`amst-${id}-${n}`); if (t) { t.scrollIntoView({ behavior: 'smooth', block: 'center' }); t.classList.add('amflash'); setTimeout(() => t.classList.remove('amflash'), 2200); } });
    el.querySelectorAll('[data-ampage]').forEach(a => a.onclick = e => { e.preventDefault(); st.page = a.dataset.ampage; draw(); const g = el.querySelector('.amgrid'); if (g && g.getBoundingClientRect().top < 0) g.scrollIntoView({ block: 'start' }); });
    el.querySelectorAll('[data-amdlall]').forEach(b => b.onclick = async () => { const o = b.innerHTML; b.disabled = true;
      try { b.innerHTML = '⏳ กำลังเตรียมไฟล์…';
        if (!window.jspdf) await new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = 'https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js'; sc.onload = ok; sc.onerror = () => no(new Error('โหลดตัวสร้าง PDF ไม่ได้')); document.head.appendChild(sc); });
        const paths = billAll(); const U = await getUrls(paths); let pdf = null;
        for (let i = 0; i < paths.length; i++) { b.innerHTML = `⏳ หน้า ${i + 1}/${paths.length}…`; const u = U[paths[i]]; if (!u) continue;
          const blob = await (await fetch(u)).blob(); const im = await createImageBitmap(blob);
          const sc = Math.min(1, 1600 / im.width); const cv = document.createElement('canvas'); cv.width = Math.round(im.width * sc); cv.height = Math.round(im.height * sc);
          const cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height); cx.drawImage(im, 0, 0, cv.width, cv.height);
          const w = cv.width, h = cv.height, o2 = w > h ? 'l' : 'p';
          if (!pdf) pdf = new window.jspdf.jsPDF({ unit: 'px', format: [w, h], orientation: o2, hotfixes: ['px_scaling'] }); else pdf.addPage([w, h], o2);
          pdf.addImage(cv.toDataURL('image/jpeg', 0.85), 'JPEG', 0, 0, w, h); }
        if (!pdf) throw new Error('ไม่มีรูปให้ดาวน์โหลด'); pdf.save('FIRST-Delivery-x-FoodAmigos.pdf'); b.innerHTML = '✓ ดาวน์โหลดแล้ว';
      } catch (e) { alert('ดาวน์โหลดไม่สำเร็จ: ' + (e.message || e)); b.innerHTML = o; } finally { b.disabled = false; setTimeout(() => { b.innerHTML = o; }, 2500); } });
    if (share && share.bindCw && el.querySelector('#falafter')) share.bindCw(el.querySelector('#falafter'));
    el.querySelectorAll('[data-faljump]').forEach(a => a.onclick = e => { e.preventDefault(); const t = document.getElementById(a.dataset.faljump === 'after' ? 'falafter' : a.dataset.faljump === 'clips' ? 'fal-clips' : 'fal' + a.dataset.faljump); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    el.querySelectorAll('[data-ampage-go]').forEach(a => a.onclick = e => { e.preventDefault(); st.page = a.dataset.ampageGo; draw(); });
    el.querySelectorAll('.falimg').forEach(im => im.onclick = () => { if (im.src) window.open(im.src, '_blank', 'noopener'); });
    el.querySelectorAll('[data-amcshow]').forEach(b => b.onclick = () => { st.credShow = !st.credShow; draw(); });
    el.querySelectorAll('[data-amside]').forEach(b => b.onclick = e => { const c = (st.creds || [])[+b.dataset.amside]; if (!c) return; e.preventDefault(); credSide(c, (st.creds || []).filter(x => !/^GloriaFood/i.test(x.country || ""))); });
    { const fq = el.querySelector('#fasq'); if (fq) fq.oninput = () => { st.faQ = fq.value; const pos = fq.selectionStart; draw(); const n = el.querySelector('#fasq'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch { } } }; }
    el.querySelectorAll('[data-fasadd]').forEach(b => b.onclick = async () => { const names = [...new Set(el.querySelector('#fasn').value.split(/\n/).map(x => x.trim()).filter(Boolean))]; if (!names.length) return;
      const c = el.querySelector('#fasc').value, note = el.querySelector('#fasnote').value.trim(); st.faC = c; b.disabled = true;
      try { const r = await share.stores.add(names.map(n => ({ name: n.slice(0, 120), country: c, note: note || null }))); st.faS = r; st.faOpen = false; } catch (e) { alert(e.message || String(e)); b.disabled = false; return; } draw(); });
    el.querySelectorAll('[data-fasdel]').forEach(b => b.onclick = async () => { const x = (st.faS || []).find(y => String(y.id) === b.dataset.fasdel); if (!x || !confirm(`ลบ “${x.name}” ออกจากรายชื่อร้านที่ใช้ Food Amigo?`)) return;
      try { st.faS = await share.stores.del(x.id); } catch (e) { alert(e.message || String(e)); } draw(); });
    el.querySelectorAll('[data-amclock]').forEach(b => b.onclick = () => { st.creds = null; st.credShow = false; st.credErr = ''; draw(); });
    el.querySelectorAll('[data-amcunlock]').forEach(f => f.onsubmit = e => { e.preventDefault(); const pw = f.pw.value; if (!pw || !share || !share.creds) return;
      st.credLoading = true; st.credErr = ''; draw();
      share.creds(pw).then(r => { st.creds = r || []; }).catch(x => { st.credErr = String(x.message || x); }).finally(() => { st.credLoading = false; draw(); }); });
    el.querySelectorAll('[data-amaud]').forEach(b => b.onclick = () => { st.aud = b.dataset.amaud; draw(); });
    el.querySelectorAll('[data-amshset]').forEach(b => b.onclick = async () => { const id = b.dataset.amshset; const v = prompt('วางลิงก์ Google Drive ของวิดีโอนี้ (ตั้งค่า Anyone with the link → Viewer แล้ว) · เว้นว่าง = ลบลิงก์', share.get(id) || ''); if (v === null) return;
      if (v.trim() && !/^https:\/\/((drive|docs)\.google\.com\/|(www\.)?youtu)/.test(v.trim())) return alert('ต้องเป็นลิงก์ Google Drive หรือ YouTube'); await share.set(id, v.trim()); const y = window.scrollY; draw(); window.scrollTo(0, y); });
    el.querySelectorAll('[data-amlang]').forEach(b => b.onclick = () => { st['doc-' + b.dataset.amlang] = b.dataset.v; const y = window.scrollY; draw(); window.scrollTo(0, y); });
    el.querySelectorAll('[data-amex]').forEach(b => b.onclick = () => { st[b.dataset.amex] = +b.dataset.i; const y = window.scrollY; draw(); window.scrollTo(0, y); });
    el.querySelectorAll('[data-amode]').forEach(b => b.onclick = () => { st[b.dataset.amode] = b.dataset.v; const y = window.scrollY; draw(); window.scrollTo(0, y); });
    el.querySelectorAll('[data-amto-guide]').forEach(a => a.onclick = e => { e.preventDefault(); const id = a.dataset.amtoGuide; if (!st.pub && !document.getElementById('amg-' + id) && st.page !== pageOf(id)) { st.page = pageOf(id); draw(); } const t = document.getElementById('amg-' + id); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    el.querySelectorAll('[data-amto]').forEach(a => a.onclick = e => { e.preventDefault(); const t = document.getElementById('amst-' + a.dataset.amto); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    el.querySelectorAll('[data-amjump]').forEach(b => b.onclick = () => { const id = b.dataset.amjump, at = +b.dataset.at; st[id] = 'video'; draw();
      const v = document.getElementById('amv-' + id); if (!v) return; v.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const go = () => { v.currentTime = at; v.play().catch(() => { }); }; if (v.readyState >= 1) go(); else v.addEventListener('loadedmetadata', go, { once: true }); });
    el.querySelectorAll('[data-amprint]').forEach(b => b.onclick = () => { document.body.classList.add('amprinting'); document.getElementById('amg-' + b.dataset.amprint).classList.add('amprint');
      window.addEventListener('afterprint', () => { document.body.classList.remove('amprinting'); document.querySelectorAll('.amprint').forEach(x => x.classList.remove('amprint')); }, { once: true });
      Promise.all([...document.querySelectorAll('.amprint img')].map(i => { i.loading = 'eager'; return i.complete && i.naturalWidth ? 1 : new Promise(r => { i.onload = i.onerror = r; setTimeout(r, 8000); }); })).then(() => window.print()); });
  };
  draw();
  if (getLib && !st.libData) getLib().then(d => { if (d && Array.isArray(d.rows)) st.libData = d; else st.libErr = (d && d.error) || 'ไม่มีข้อมูล'; const y = window.scrollY; draw(); window.scrollTo(0, y); }).catch(e => { st.libErr = String(e && e.message || e); draw(); });
}

/* Credentials side by side: the site opens on the left, a small window with Email / Password copy buttons on the right */
function credSide(c, all) {
  const sw = screen.availWidth || 1440, sh = screen.availHeight || 900, pw = Math.min(380, Math.round(sw * 0.28)), left = (screen.availLeft || 0), top = (screen.availTop || 0);
  const pop = window.open('', 'lfycreds', `popup=yes,width=${pw},height=${sh},left=${left + sw - pw},top=${top}`);
  let site = null; try { site = window.open(c.url, 'lfyfa', `popup=yes,width=${sw - pw},height=${sh},left=${left},top=${top}`); } catch { }
  if (!pop) { alert('เบราว์เซอร์บล็อกหน้าต่าง popup — กดไอคอน popup ที่ช่อง URL ด้านบน แล้วเลือก "อนุญาตเสมอ" จากนั้นกดอีกครั้ง'); return; }
  const E = v => String(v || '').replace(/[&<>"]/g, x => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[x]));
  const card = (x, main) => `<div class="c${main ? ' m' : ''}"><h3>${E(x.flag || '')} ${E(x.country)}</h3>
    <button data-v="${E(x.email)}"><span>Email</span><code>${E(x.email)}</code><b>📋</b></button>
    <button data-v="${E(x.password)}"><span>Password</span><code>••••••••••</code><b>📋</b></button>
    ${main ? '' : `<button data-v="${E(x.url)}"><span>URL</span><code>${E(x.url.replace(/^https:\/\//, ''))}</code><b>📋</b></button>`}</div>`;
  const others = (all || []).filter(x => x !== c);
  pop.document.open();
  pop.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>🔑 ${E(c.country)} · LFY Tracker</title><style>
    body{margin:0;font:14px -apple-system,Segoe UI,Arial;background:#F1F5F9;color:#0F172A}
    .top{background:#1E40AF;color:#fff;padding:10px 12px;font-weight:700}.top small{display:block;font-weight:400;opacity:.85;font-size:12px}
    .w{padding:10px}.c{background:#fff;border:1px solid #E2E8F0;border-radius:10px;padding:10px;margin-bottom:10px}.c.m{border:2px solid #1E40AF}
    h3{margin:0 0 8px;font-size:15px}button{display:flex;align-items:center;gap:8px;width:100%;text-align:left;border:1px solid #CBD5E1;background:#F8FAFC;border-radius:8px;padding:9px 10px;margin:6px 0;cursor:pointer;font:inherit}
    button:hover{background:#EFF6FF;border-color:#1E40AF}button span{width:68px;color:#64748B;font-size:12px}button code{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px}
    button.ok{background:#DCFCE7;border-color:#16A34A}.go{background:#1E40AF;color:#fff;border:0;justify-content:center;font-weight:700}
    details summary{cursor:pointer;color:#475569;margin:4px 0 8px}.n{font-size:12px;color:#B91C1C;margin-top:6px}</style></head><body>
    <div class="top">🔑 ${E(c.flag || '')} ${E(c.country)} — กดเพื่อ Copy แล้ววางในหน้า login<small>🔒 INTERNAL · ห้ามส่งให้ร้าน</small></div><div class="w">
    ${card(c, true)}<button class="go" id="go">↗ เปิด ${E(c.url.replace(/^https:\/\//, ''))} ทางซ้าย</button>
    ${others.length ? `<details><summary>บัญชีอื่น (${others.length})</summary>${others.map(x => card(x, false)).join('')}</details>` : ''}
    <div class="n">ปิดหน้าต่างนี้เมื่อ login เสร็จ</div></div></body></html>`);
  pop.document.close();
  const d = pop.document;
  d.querySelectorAll('button[data-v]').forEach(b => b.onclick = async () => { const v = b.getAttribute('data-v'); try { await pop.navigator.clipboard.writeText(v); } catch { try { const t = d.createElement('textarea'); t.value = v; d.body.appendChild(t); t.select(); d.execCommand('copy'); t.remove(); } catch { } }
    b.classList.add('ok'); const k = b.querySelector('b'); k.textContent = '✓'; setTimeout(() => { b.classList.remove('ok'); k.textContent = '📋'; }, 1500); });
  d.getElementById('go').onclick = () => { const w = pop.opener ? pop.opener.open(c.url, 'lfyfa', `popup=yes,width=${sw - pw},height=${sh},left=${left},top=${top}`) : null; if (!w) pop.open(c.url, '_blank'); };
  if (!site) d.getElementById('go').style.outline = '3px solid #F59E0B';
  try { pop.focus(); } catch { }
}

/* For customer: one message to copy and send to the store — introduction + every customer how-to clip (new clips are added automatically) */
const AMIGO_YT_PLAYLIST = 'https://www.youtube.com/playlist?list=PLY99iIOarqZ8';
function custClips(share) { return AMIGO_GUIDES.filter(g => g.aud === 'customer').map(g => ({ g, u: g.yt || (share && share.get && share.get(g.id)) }))
  .sort((a, b) => (a.g.id === 'restaurant-backend' ? 1 : 0) - (b.g.id === 'restaurant-backend' ? 1 : 0)); }
function custList(all, lang) { return all.map((x, i) => `${i + 1}. ${x.g.title}${x.g.mins ? ' (' + x.g.mins + (lang === 'th' ? ' นาที' : ' min') + ')' : ''}\n   ${x.u}`).flatMap((l, i) => i ? ['', l] : [l]); }
const CUST_SUBJ = 'Welcome to your new Local For You ordering system · ยินดีต้อนรับสู่ระบบสั่งอาหารใหม่';
/* formal email: English first, then Thai */
function custEmailText(share, name) {
  const all = custClips(share).filter(x => x.u); const hi = String(name || '').trim();
  return [`Dear ${hi ? hi + ' ' : ''}team,`, '',
    'Congratulations! 🎉 Your restaurant has been successfully upgraded to the new Local For You online ordering system, and everything is ready to use.', '',
    'From now on, new orders will arrive in the Order Inbox app on your restaurant\'s tablet. Please keep the app open, and keep the tablet charged and connected to the internet, so you never miss an order.', '',
    'To help your team get started, we have prepared short how-to videos (1–3 minutes each):', '', ...custList(all, 'en'), '',
    `▶ Watch them all in one place: ${AMIGO_YT_PLAYLIST}`, '',
    'If you have any questions or need help at any time, simply reply to this email or message us on our usual chat. Our team is always happy to help.', '',
    'Thank you for choosing Local For You. We look forward to supporting your restaurant.', '', 'Kind regards,', 'Local For You Support Team', '', '———', '',
    `เรียน ทีมร้าน${hi ? ' ' + hi : ''}`, '',
    'ขอแสดงความยินดีค่ะ 🎉 ทางร้านได้อัปเกรดเป็นระบบสั่งอาหารออนไลน์ใหม่ของ Local For You เรียบร้อยแล้ว และพร้อมใช้งานได้ทันทีค่ะ', '',
    'ตั้งแต่นี้ไป ออเดอร์ใหม่จะเข้ามาที่แอป Order Inbox บนแท็บเล็ตของร้าน รบกวนเปิดแอปค้างไว้ ชาร์จแบตเตอรี่และเชื่อมต่ออินเทอร์เน็ตไว้เสมอ เพื่อไม่ให้พลาดออเดอร์นะคะ', '',
    'เพื่อให้ทีมของร้านเริ่มใช้งานได้ง่ายขึ้น เราได้เตรียมวิดีโอสอนการใช้งานสั้นๆ ไว้ให้ (คลิปละ 1–3 นาที):', '', ...custList(all, 'th'), '',
    `▶ ดูคลิปทั้งหมดรวมที่เดียว: ${AMIGO_YT_PLAYLIST}`, '',
    'หากมีคำถามหรือต้องการความช่วยเหลือ สามารถตอบกลับอีเมลนี้หรือทักแชทมาได้ตลอดเลยค่ะ ทีมงานยินดีช่วยเหลือเสมอ', '',
    'ขอบคุณที่ไว้วางใจ Local For You ค่ะ', '', 'ด้วยความเคารพ', 'ทีม Local For You Support'].join('\n');
}
const CUST_DEF = {
  th: `สวัสดีทีม{name}

ยินดีต้อนรับสู่ระบบสั่งอาหารออนไลน์ใหม่กับ Local For You! ออเดอร์จะเข้ามาที่แอป Order Inbox บนแท็บเล็ตของร้าน

นี่คือวิดีโอสอนการใช้งานสั้นๆ สำหรับทีมของร้าน (คลิปละ 1–3 นาที):

{clips}

หากมีคำถาม ตอบกลับข้อความนี้ได้เลย ยินดีช่วยเหลือ

ขอบคุณ
Local For You Support`,
  en: `Hi{name} team,

Welcome to your new online ordering system with Local For You! Orders come into the Order Inbox app on your tablet.

Here are short how-to videos for your team (1–3 minutes each):

{clips}

If you have any questions, just reply to this message. We are happy to help!

Kind regards,
Local For You Support`
};
function custMsgText(share, name, lang) {
  const all = custClips(share).filter(x => x.u); const hi = String(name || '').trim();
  const pl = (lang === 'th' ? '▶ ดูคลิปทั้งหมดรวมที่เดียว: ' : '▶ Watch them all in one place: ') + AMIGO_YT_PLAYLIST;
  const clips = custList(all, lang).join('\n') + '\n\n' + pl; const nameTok = hi ? ' ' + hi : '';
  const tpl = (share && share.tpl && share.tpl('cust_' + lang)) || CUST_DEF[lang];
  return tpl.replace(/{name}/g, nameTok).replace(/{clips}/g, clips);
}
function custMsgCard(share, st) {
  const E = v => String(v == null ? '' : v).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const lang = st.custLang || 'en', clips = custClips(share), miss = clips.filter(x => !x.u), t = custMsgText(share, st.custName || '', lang);
  const canEdit = !!(share && share.mgr && share.saveTpl);
  if (st.cmEdit === lang && canEdit) { const raw = (share.tpl && share.tpl('cust_' + lang)) || CUST_DEF[lang];
    return `<div class="card" style="border:2px solid #0F766E"><h2 style="margin:0 0 4px">✏️ แก้ไขข้อความแนะนำร้าน (${lang === 'th' ? 'ไทย' : 'อังกฤษ'})</h2>
      <div class="small muted" style="margin-bottom:6px">ใช้ตัวแปรได้: <code>{name}</code> ชื่อร้าน · <code>{clips}</code> รายการคลิปวิธีใช้ (ใส่ให้อัตโนมัติ)</div>
      <textarea id="cmtpl" rows="14" style="width:100%;font:13px/1.5 ui-monospace,Menlo,monospace;white-space:pre-wrap">${E(raw)}</textarea>
      <div class="row" style="gap:8px;margin-top:8px"><button class="btn p" data-cmtplsave="${lang}">💾 บันทึก</button><button class="btn" data-cmtplcancel="1">ยกเลิก</button><button class="btn s" data-cmtplreset="${lang}" style="margin-left:auto">↺ คืนค่าเริ่มต้น</button></div></div>`; }
  return `<div class="card" style="border:2px solid #0F766E"><h2 style="margin:0 0 4px">💬 ข้อความแนะนำร้าน + วิธีใช้ <small>copy ไปส่งร้านได้เลย · คลิปใหม่ในหน้านี้จะถูกเพิ่มเข้าข้อความเองอัตโนมัติ</small></h2>
    <div class="row" style="gap:8px;flex-wrap:wrap;align-items:center;margin:8px 0"><label class="small">ชื่อร้าน <input id="cmname" value="${E(st.custName || '')}" placeholder="เช่น Nisa Thai (เว้นว่างได้)" style="min-width:240px"></label>
      <span class="row" style="gap:4px"><button class="btn s ${lang === 'en' ? 'p' : ''}" data-cmlang="en">🇬🇧 English</button><button class="btn s ${lang === 'th' ? 'p' : ''}" data-cmlang="th">🇹🇭 ภาษาไทย</button></span>
      <button class="btn p" data-cmcopy data-amsh="${E(t)}">📋 Copy ข้อความ${lang === 'th' ? 'ภาษาไทย' : 'ภาษาอังกฤษ'} (${clips.length - miss.length} คลิป)</button>${canEdit ? `<button class="btn s" data-cmtpledit="${lang}">✏️ แก้ไขข้อความ</button>` : ''}</div>
    <div class="row" style="gap:8px;flex-wrap:wrap;align-items:center;margin:0 0 8px;padding:8px 10px;background:#EFF6FF;border-radius:10px"><b class="small">📧 อีเมล (ทางการ · อังกฤษ + ไทย ในฉบับเดียว)</b>
      <button class="btn s p" data-cmmail data-amsh="${E(custEmailText(share, st.custName || ''))}">📋 Copy อีเมล</button><button class="btn s" data-amsh="${E(CUST_SUBJ)}">📋 Copy หัวข้อ</button>
      <a class="btn s" id="cmgmail" href="${E('https://mail.google.com/mail/?view=cm&fs=1&su=' + encodeURIComponent(CUST_SUBJ) + '&body=' + encodeURIComponent(custEmailText(share, st.custName || '')))}" target="_blank" rel="noopener">✉️ เปิด Gmail พร้อมข้อความ</a></div>
    <textarea id="cmtext" readonly rows="12" style="width:100%;font:13px/1.5 ui-monospace,Menlo,monospace;white-space:pre;background:#F8FAFC">${E(t)}</textarea>
    ${miss.length ? `<div class="small" style="color:#B45309;margin-top:6px">⚠️ ยังไม่ได้อยู่ในข้อความเพราะยังไม่มีลิงก์ Drive: ${miss.map(x => E(x.g.title)).join(', ')} — ใส่ลิงก์ด้วยปุ่ม ✏️ ใส่ลิงก์ Drive ที่คลิปนั้น</div>` : ''}</div>`;
}

/* 📣 Upgrade invitation message (TH / EN) — copy and send to the store, shown above Building Process */
const UPG_IOS = 'https://apps.apple.com/th/app/order-inbox-orders/id6813492152?l=th';
const UPG_PASS = 'Localeats@1';
const UPG_DEF = {
  th: `สวัสดีค่ะ {hon}{contact} 😊 {sender}จากทีมอัปเกรดระบบนะคะ
มีข่าวดีมาบอกค่ะ ร้าน {store} ได้คิวอัปเกรดเป็นระบบและเว็บไซต์ใหม่แล้วนะคะ ✨
ระบบเก่าของทางร้านจะปิดใช้งานในอีก 30 วัน {sender}เลยจะรบกวนขอนัดวันอัปเกรดระบบกับทางร้าน เพื่อให้ใช้งานได้อย่างต่อเนื่องค่ะ

ทีมเราจะช่วยดูแลทั้งติดตั้งระบบใหม่ เชื่อมกับอุปกรณ์เดิมของร้าน แล้วลองสั่ง Test Order กับดูเว็บไซต์ใหม่ไปด้วยกัน ใช้เวลาแค่ 15–20 นาทีค่ะ
อาทิตย์นี้{hon}{contact}และทางร้านสะดวกวันไหนเวลาไหนดีคะ 😊

🌐 ลองดูหน้าตาเว็บไซต์ใหม่ได้ที่นี่ค่ะ: {site}
📲 ถ้าสะดวก โหลดแอปรับออเดอร์ "Order Inbox" ลงเครื่องที่ร้านใช้รับออเดอร์ไว้ก่อนได้เลยนะคะ
Android: {play}
iPhone/iPad: {ios}

🔑 ข้อมูลเข้าสู่ระบบใหม่ของร้านค่ะ
Username (อีเมล): {user}
Password: {pass}

ขอบคุณมากนะคะ 🙏`,
  en: `Hi {contact} 😊 It's {sender} from the system upgrade team!
Good news: {store} is next in line for our new ordering system and a fresh new website ✨
The old system will be switched off in 30 days, so let's book your upgrade now and keep everything running smoothly.

No stress at all, our team takes care of everything: we set up the new system, connect the devices you already have, and do a quick test order and website check with you. It only takes about 15–20 minutes.
Which day and time this week suits you and the restaurant? 😊

🌐 Have a peek at your new website: {site}
📲 If you can, please download our order app "Order Inbox" on the device you use to take orders:
Android: {play}
iPhone/iPad: {ios}

🔑 Your new system login:
Username (email): {user}
Password: {pass}

Thanks so much 🙏`
};
function upgMsgText(st, lang, share) {
  const h = st.upHon || 'พี่', c = (st.upcontact || '').trim(), n = (st.upstore || '').trim(), me = (st.upsender || '').trim(), site = (st.upsite || '').trim(), email = (st.upemail || '').trim();
  const tpl = (share && share.tpl && share.tpl('upg_' + lang)) || UPG_DEF[lang];
  let out = tpl.replace(/{hon}/g, h).replace(/{contact}/g, c || '....').replace(/{store}/g, n || '.......').replace(/{sender}/g, me || (lang === 'en' ? 'Aom' : 'ออม')).replace(/{site}/g, site || '....').replace(/{play}/g, FA_PLAY).replace(/{ios}/g, UPG_IOS).replace(/{user}/g, email || '....').replace(/{pass}/g, UPG_PASS);
  if (!out.includes(UPG_PASS)) { // old saved template without a login section — add it at the bottom
    const blk = lang === 'th' ? `🔑 ข้อมูลเข้าสู่ระบบใหม่ของร้านค่ะ\nUsername (อีเมล): ${email || '....'}\nPassword: ${UPG_PASS}` : `🔑 Your new system login:\nUsername (email): ${email || '....'}\nPassword: ${UPG_PASS}`;
    const thanks = lang === 'th' ? 'ขอบคุณมากนะคะ 🙏' : 'Thanks so much 🙏';
    out = out.includes(thanks) ? out.replace(thanks, blk + '\n\n' + thanks) : out + '\n\n' + blk;
  }
  return out;
}
function upgMsgCard(st, share) {
  const E = v => String(v == null ? '' : v).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const lang = st.upLang || 'th', t = upgMsgText(st, lang, share);
  const canEdit = !!(share && share.mgr && share.saveTpl);
  if (st.upEdit === lang && canEdit) { const raw = (share.tpl && share.tpl('upg_' + lang)) || UPG_DEF[lang];
    return `<div class="card" style="border:2px solid #2563EB"><h2 style="margin:0 0 4px">✏️ แก้ไขข้อความอัปเกรด (${lang === 'th' ? 'ไทย' : 'อังกฤษ'})</h2>
      <div class="small muted" style="margin-bottom:6px">ใช้ตัวแปรได้: <code>{contact}</code> ชื่อผู้ติดต่อ · <code>{store}</code> ชื่อร้าน · <code>{sender}</code> ชื่อคนส่ง · <code>{hon}</code> คำเรียก (พี่/คุณ) · <code>{site}</code> ลิงก์เว็บ · <code>{play}</code>/<code>{ios}</code> ลิงก์แอป · <code>{user}</code> อีเมล/Username · <code>{pass}</code> Password (Localeats@1)</div>
      <textarea id="uptpl" rows="16" style="width:100%;font:13px/1.5 ui-monospace,Menlo,monospace;white-space:pre-wrap">${E(raw)}</textarea>
      <div class="row" style="gap:8px;margin-top:8px"><button class="btn p" data-uptplsave="${lang}">💾 บันทึก</button><button class="btn" data-uptplcancel="1">ยกเลิก</button><button class="btn s" data-uptplreset="${lang}" style="margin-left:auto">↺ คืนค่าเริ่มต้น</button></div></div>`; }
  const f = (id, lab, ph, w) => `<div class="small"><div style="font-weight:700;margin-bottom:2px">${lab}</div><input id="${id}" value="${E(st[id] || '')}" placeholder="${ph}" style="width:${w}px"></div>`;
  return `<div class="card" style="border:2px solid #2563EB"><h2 style="margin:0 0 4px">📣 ข้อความแจ้งเตือนอัปเกรดระบบ <small>ส่งร้านเพื่อนัดวันอัปเกรด · ใส่ชื่อแล้ว Copy ไปวางได้เลย</small></h2>
    <div class="row" style="gap:10px;flex-wrap:wrap;align-items:flex-end;margin:8px 0">${`<div class="small"><div style="font-weight:700;margin-bottom:2px">เรียกว่า</div><span class="row" style="gap:4px"><button class="btn s ${(st.upHon || 'พี่') === 'พี่' ? 'p' : ''}" data-uphon="พี่">พี่</button><button class="btn s ${st.upHon === 'คุณ' ? 'p' : ''}" data-uphon="คุณ">คุณ</button></span></div>` + f('upcontact', 'ชื่อผู้ติดต่อ', 'เช่น นิสา', 150)}${f('upstore', 'ชื่อร้าน', 'เช่น Nisa Thai', 200)}${f('upsender', 'ชื่อคนส่ง', 'ออม / Aom', 110)}${f('upsite', 'ลิงก์ New Website looks', 'https://…', 260)}${f('upemail', 'อีเมลเข้าระบบร้าน (Username)', 'name@example.com', 240)}</div>
    <div class="small muted" style="margin:-2px 0 6px">🔑 Password จะเป็น <b>${UPG_PASS}</b> เสมอ (ใส่ให้อัตโนมัติท้ายข้อความ)</div>
    <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center;margin-bottom:8px"><button class="btn s ${lang === 'th' ? 'p' : ''}" data-uplang="th">🇹🇭 ภาษาไทย</button><button class="btn s ${lang === 'en' ? 'p' : ''}" data-uplang="en">🇬🇧 English</button>
      <button class="btn p" data-upcopy data-amsh="${E(t)}">📋 Copy ข้อความ${lang === 'th' ? 'ภาษาไทย' : 'ภาษาอังกฤษ'}</button>${canEdit ? `<button class="btn s" data-uptpledit="${lang}">✏️ แก้ไขข้อความ</button>` : ''}</div>
    <textarea id="uptext" readonly rows="14" style="width:100%;font:13px/1.5 ui-monospace,Menlo,monospace;white-space:pre-wrap;background:#F8FAFC">${E(t)}</textarea></div>`;
}
