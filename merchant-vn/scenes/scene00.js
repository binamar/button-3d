/* المشهد 0 — افتتاحية */
SCENES.scene00 = {
  id:'scene00',
  title:'افتتاحية',
  bg:'village_gate',
  filter:'dawn',
  music:'village_calm',
  ambient:'wind_far',
  next:'scene01',
  script:[
    {t:'fx', name:'fade-in'},
    {t:'narr', text:'قرية على حافة الخريطة، لا اسم لها في دواوين الملك.'},
    {t:'narr', text:'ثلاثة أيام تفصلها عن أقرب مدينة، وثلاثة ليالٍ تفصلها عن الخوف.'},
    {t:'narr', text:'عربة توقفت عند البوابة الغربية. عليها تاجر كان مقاتلًا، وخلفه ثلاثة لا يعرفون ماذا ينتظرهم.'},
    {t:'wait', ms:900},
    {t:'fx', name:'fade-out'},
    {t:'narr', text:'قالوا إن الوحوش تأتي من الغابة. لكن مالك يعرف أن الوحوش لا تُغلِق الأبواب من الداخل.'},
    {t:'wait', ms:700},
    {t:'fx', name:'vignette'},
    {t:'narr', text:'الفصل الأول: المدخل.'},
    {t:'wait', ms:800}
  ]
};
