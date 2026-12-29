/* المشهد 6 — أطراف الغابة (فجر) */
SCENES.scene06 = {
  id:'scene06',
  title:'المشهد 6 — أطراف الغابة',
  bg:'forest_edge',
  filter:'dawn',
  music:'moral_theme',
  ambient:'birds_dawn',
  tension:0.45,
  next:'scene07',
  script:[
    {t:'fx', name:'fade-in'},
    {t:'narr', text:'قبل الفجر، خرج مالك وحده إلى أطراف الغابة. كان معه قناع أبيض لم يلبسه بعد.'},
    {t:'show', who:'ghurab', pose:'stand', at:'center', size:4, expr:'neutral'},
    {t:'say', who:'ghurab', pose:'stand', expr:'neutral', at:'center', text:'أعيدوا صغارنا، ولا يموت أحد بعد اليوم.'},
    {t:'say', who:'malik', pose:'stand', expr:'surprised', at:'left', text:'من قال لكم إنهم هنا؟'},
    {t:'say', who:'ghurab', pose:'roar', expr:'angry', at:'center', text:'قال إنه يسمع بكاءهم تحت الأرض. رجل منكم.'},
    {t:'say', who:'ghurab', pose:'wounded', expr:'sad', at:'center', text:'بينهم روك. كان الوحيد الذي يقول: انتظروا.'},
    {t:'say', who:'malik', pose:'think', expr:'sad', at:'left', text:'(روك… اسم طفل. من يسمّي طفلاً «روك» ثم يجعله جنديًا؟)'},
    {t:'show', who:'lina', pose:'stand', at:'right', size:2, expr:'worried'},
    {t:'say', who:'lina', pose:'stand', expr:'worried', at:'right', text:'مهلة حتى الغروب. هذا ما قالته عيون غراك، حتى قبل أن يتكلم.'},
    {t:'narr', text:'منحهم مهلة حتى الغروب. لا أكثر.'},
    {t:'say', who:'malik', pose:'stand', expr:'neutral', at:'left', text:'سأبحث في القبو. وإن كان ما  تحت الأرض سيئًا، فلن يكون آخر ما يُكتب.'},
    {t:'fx', name:'vignette'},
    {t:'wait', ms:800}
  ]
};
