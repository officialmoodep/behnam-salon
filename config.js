/* اطلاعات مغازه: فقط همین فایل را عوض کنید */
const SHOP={
 name:"Behnam Salon",
 phone:"09120000000",     // نمونه؛ شمارهٔ واقعی را بنویسید
 instagram:"",            // آیدی پیج بدون @ (با پر کردنش، لمس قیمت دایرکت را باز می‌کند)
 address:"مشهد، بلوار سرافرازان، سرافرازان ۱۰، رز ۶",
 open:10, close:21,   // ساعت باز و بسته شدن (۲۴ ساعته، به وقت تهران)
 closedDays:[],      // روزهای تعطیل: 0=یکشنبه ... 5=جمعه، 6=شنبه
 location:"36.3005109,59.5151808", // اختیاری: «عرض,طول» برای نمایش نقشه داخل سایت
 mapLink:"https://nshn.ir/Qb1JbXQJxQ9Y", // لینک نشان
 hours:"هر روز ۱۰ صبح تا ۹ شب",
 services:["اصلاح مو","اصلاح ریش","مو و ریش","گریم داماد"],
 models:[ // برای هر مدل عکس (poster) یا ویدئو (video) در پوشهٔ videos بگذارید؛ بدون عکس «به‌زودی» نشان داده می‌شود
  {name:"فید با خط فرق و فرم ریش",video:"videos/model-1.mp4",poster:"videos/model-1.jpg"},
  {name:"کراپ فرانسوی (تصویر نمونه)",poster:"images/model-crop.webp"},
  {name:"کلاسیک (تصویر نمونه)",poster:"images/model-classic.webp"},
  {name:"داماد (تصویر نمونه)",poster:"images/model-groom.webp"}],
 products:[
  {name:"قیچی آرایشگاهی ساوو مدل RW-110",images:["images/scissors-1.webp","images/scissors-2.webp"],about:"استیل ضدزنگ، در چند رنگ دسته"},
  {name:"دسته تیغ اصلاح رویال مدل CH_03",images:["images/razor-1.webp","images/razor-2.webp"],about:"دستهٔ چوبی و بدنهٔ استیل ضدزنگ"}]
};
