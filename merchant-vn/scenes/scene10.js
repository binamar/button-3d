/* المشهد 10 — النهايات الأربع */
SCENES.scene10 = {
  id:'scene10',
  title:'النهاية',
  bg:'square',
  filter:'dawn',
  music:'moral_theme',
  tension:1,
  next:null,
  script:[
    {t:'label', id:'start'},
    {t:'if', cond:{flag:'end', value:'1'}, goto:'end1'},
    {t:'if', cond:{flag:'end', value:'2'}, goto:'end2'},
    {t:'if', cond:{flag:'end', value:'4'}, goto:'end4'},
    {t:'goto', to:'end3'},

    /* ----- النهاية 1: تاج مقابل سلام ----- */
    {t:'label', id:'end1'},
    {t:'bg', name:'square', filter:'dawn'},
    {t:'show', who:'malik', pose:'stand', at:'left', size:3, expr:'neutral'},
    {t:'say', who:'malik', pose:'stand', expr:'neutral', at:'left', text:'خُذ الملك. تاجٌ مقابل سلام.'},
    {t:'fx', name:'shake'},
    {t:'sfx', name:'monster_roar'},
    {t:'say', who:'ghurab', pose:'roar', expr:'angry', at:'center', text:'تاجٌ لا يُغلق بابًا على طفل.'},
    {t:'narr', text:'لكن غراك أخذ الملك، وانتهت الهجمات، وبدأت حربٌ على العرش.'},
    {t:'narr', text:'عُرف الملك على حقيقته، وبقيت القرية، تهدأ.'},
    {t:'say', who:'malik', pose:'think', expr:'sad', at:'left', text:'رأيت الأدلة. وكل من يراها يبقى خطرًا على من دفع ثمنها.'},
    {t:'ending', n:1},

    /* ----- النهاية 2: كبش الكاذب ----- */
    {t:'label', id:'end2'},
    {t:'show', who:'malik', pose:'stand', at:'left', size:3, expr:'neutral'},
    {t:'say', who:'malik', pose:'stand', expr:'neutral', at:'left', text:'خُذ الرجل الذي دفعكم إلى هنا. خذه وكفّ عن القرية.'},
    {t:'show', who:'idris', pose:'stand', at:'right', size:2, expr:'surprised'},
    {t:'say', who:'idris', pose:'stand', expr:'surprised', at:'right', text:'كنت أعيد لكم الاعتبار… أنت لا تبيع، أنت تشتري الموت!'},
    {t:'say', who:'ghurab', pose:'stand', expr:'sad', at:'center', text:'كبش الكاذب.'},
    {t:'narr', text:'أخذ الوحوش الرجل الذي دفعهم إلى القرية، وعاد صغارهم.'},
    {t:'narr', text:'بقي ختم الملك مدفونًا تحت الرماد، وبقي المال في جيب إدريس.'},
    {t:'ending', n:2},

    /* ----- النهاية 3: ذهب ورماد ----- */
    {t:'label', id:'end3'},
    {t:'sfx', name:'coin'},
    {t:'show', who:'malik', pose:'think', expr:'neutral', at:'left', size:3},
    {t:'say', who:'malik', pose:'think', expr:'neutral', at:'left', text:'عدّ الذهب مرتين. المرة الأولى تعرف ثمنه، والثانية تعرف ثمنك.'},
    {t:'narr', text:'دُفنت الحقيقة مع العظام. سقط غراك وهو يبتعد.'},
    {t:'say', who:'ghurab', pose:'wounded', expr:'sad', at:'center', text:'لم نبع أرضنا… بعنا خبزنا.'},
    {t:'ending', n:3},

    /* ----- النهاية 4: انتظروا ----- */
    {t:'label', id:'end4'},
    {t:'musicStop'},
    {t:'show', who:'malik', pose:'point', at:'left', size:3, expr:'angry'},
    {t:'say', who:'malik', pose:'point', expr:'angry', at:'left', text:'دعني أحكي لك كيف مات روك.'},
    {t:'narr', text:'لم يرفع مالك سيفًا. رفع صوتًا.'},
    {t:'say', who:'malik', pose:'stand', expr:'neutral', at:'left', text:'هذا ختم الملك على قيود طفل. وهذا حجر كتب فيه من باع القرية. وخمسة أدلة مع خمسة رجال رأوا كل شيء.'},
    {t:'sfx', name:'horn'},
    {t:'fx', name:'shake'},
    {t:'narr', text:'أمام الأدلة انقلب الحرس على الملك.'},
    {t:'say', who:'ghurab', pose:'stand', expr:'surprised', at:'center', text:'انتظروا.'},
    {t:'narr', text:'لم يمت أحد. ووقف إدريس أمام الجميع، وتعلّم الوحوش اسم من قال: انتظروا.'},
    {t:'ending', n:4}
  ]
};
