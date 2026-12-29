/* المشهد 7 — القبو */
SCENES.scene07 = {
  id:'scene07',
  title:'المشهد 7 — القبو',
  bg:'cellar',
  music:null,
  ambient:'water_drops',
  tension:0.6,
  next:'scene08',
  script:[
    {t:'fx', name:'fade-in'},
    {t:'narr', text:'لا موسيقى هنا. فقط قطرات ماء، وقيد، وعظام صغيرة.'},
    {t:'show', who:'malik', pose:'stand', at:'left', size:3, expr:'neutral'},
    {t:'show', who:'lina', pose:'kneel', at:'right', size:2, expr:'sad'},
    {t:'say', who:'lina', pose:'kneel', expr:'sad', at:'right', text:'قيود بأبعاد أيدٍ صغيرة… ليست أيدٍ وحوش.'},
    {t:'say', who:'malik', pose:'think', expr:'neutral', at:'left', text:'ختم الملك على القيد. هذا ليس غنيمة حرب، هذا سجلّ مشتريات.'},
    {t:'clue', id:'king_seal'},
    {t:'say', who:'lina', pose:'kneel', expr:'sad', at:'right', text:'ثم ماتوا… أراد تدريبهم سلاحًا لحربه.'},
    {t:'narr', text:'«دعوهم أنهم أحياء، وحين ينتهيون من القرية سينسحبون إلى القصر» — حجر خلف دفتر إدريس.'},
    {t:'clue', id:'idris_stone'},
    {t:'say', who:'malik', pose:'stand', expr:'angry', at:'left', text:'إدريس لم يساعدنا. إدريس دفعنا إلى هنا لنرى ما لا يجب أن يُرى.'},
    {t:'show', who:'haroun', pose:'stand', at:'center', size:2, expr:'sad'},
    {t:'say', who:'haroun', pose:'stand', expr:'sad', at:'center', text:'أخذت المال. قلت لنفسي: قبو فارغ لبضعة أيام.'},
    {t:'say', who:'malik', pose:'stand', expr:'neutral', at:'left', text:'كم دفعوا لك يا مختار؟ كم ثمن «قبو فارغ»؟'},
    {t:'say', who:'haroun', pose:'stand', expr:'sad', at:'center', text:'ما يكفي لأدفع ثمن صمتي مرتين. لم أكن أعلم أن الصمت له سعر كهذا.'},
    {t:'say', who:'lina', pose:'kneel', expr:'angry', at:'right', text:'خمسة أدلة. حائط، وبئر، وقفل، وختم، وحجر. كلها تنتهي عند رجل واحد… أو عند رجلين.'},
    {t:'sfx', name:'horn'},
    {t:'narr', text:'بوق بعيد. ثم أقرب. ثم أقرب من أن يكون صدى.'},
    {t:'fx', name:'shake'},
    {t:'say', who:'malik', pose:'stand', expr:'neutral', at:'left', text:'الملك وصل. ويريد محو كل هذا قبل أن تشروق الشمس.'},
    {t:'fx', name:'fade-out'},
    {t:'wait', ms:700}
  ]
};
