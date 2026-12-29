/* المشهد 9 — الساحة (نهار) + القرار */
SCENES.scene09 = {
  id:'scene09',
  title:'المشهد 9 — الساحة',
  bg:'square',
  filter:'dawn',
  music:'moral_theme',
  ambient:'wind_far',
  tension:0.9,
  next:'scene10',
  script:[
    {t:'fx', name:'fade-in'},
    {t:'narr', text:'في النهار تبدو الساحة أصغر. الملك جاء بدرعه الكامل وحرسٍ يعرفون أسماء بعضهم.'},
    {t:'show', who:'king', pose:'stand', at:'center', size:3, expr:'smile'},
    {t:'say', who:'king', pose:'stand', expr:'smile', at:'center', text:'اقتلوا هذه، احرقوا القبو والبهائم. سأدفع ضعف أجرك يا تاجر الغروب.'},
    {t:'show', who:'ghurab', pose:'stand', at:'farleft', size:4, expr:'angry'},
    {t:'say', who:'ghurab', pose:'roar', expr:'angry', at:'farleft', text:'أين صغارنا؟ يا تاجر الغروب.'},
    {t:'show', who:'lina', pose:'stand', at:'right', size:2, expr:'worried'},
    {t:'say', who:'lina', pose:'stand', expr:'worried', at:'right', text:'أيًا كان قرارك سنتحمله… كان قرارك منذ دخلت البوابة.'},
    {t:'say', who:'malik', pose:'think', expr:'neutral', at:'left', text:'(خمس أدلة. وكل واحد منها سلاح. والسؤال: أيّها يشتري أكبر عدد من الأرواح.)'},
    {t:'choice', options:[
      {text:'سلّم الملك', tag:'النهاية 1', set:{end:'1'}},
      {text:'سلّم إدريس', tag:'النهاية 2', set:{end:'2'}},
      {text:'خذ الذهب، وقاتل، وادفن الحقيقة', tag:'النهاية 3', set:{end:'3'}},
      {text:'«دعني أحكي لك كيف مات روك»', tag:'يتطلب الخمس أدلة', set:{end:'4'}, cond:{clues:5}, hidden:true}
    ]},
    {t:'label', id:'after'},
    {t:'fx', name:'vignette'},
    {t:'wait', ms:700}
  ]
};
