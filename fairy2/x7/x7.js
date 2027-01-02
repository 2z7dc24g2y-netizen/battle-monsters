/* 第五冊（九上）《西遊記》第 1 島「花果山」，課本第 1 章 直線運動。由 index.html 在 X7 打開時載入，蓋掉原本的地圖、關卡和人物；存檔分開（fairy2.b5）。
   正式圖放 fairy2/art/代號.webp，並把代號加進 X7HAVE；沒有圖的先用下面的暫代圖。 */
(function(){
const B4=BOOK===4,B3=BOOK===3,B2=BOOK===2||B3||B4,DIR=B4?'b4':B3?'b3':B2?'b2':'x7';   // B2＝第二、三冊共用的設定，B3＝只有第三冊
//   // 第二冊也用這一套共用程式，島放在 b2/
const X=200;                       // 世界座標的起點：離原本的地圖很遠，不會碰到寫死座標的舊東西
// 已經有正式圖的代號：圖放 fairy2/art/代號.webp，再把代號加進來。X7SAME＝還沒畫的先借用同一個人的圖
const X7HAVE='c0_em3 c0_em4 c0_night1 c0_night2 c0_night3 c1_em1 c1_em2 c1_em3 c2_em1 c2_em2 c2_em3 c2_em4 c3_em1 c3_em2 c3_em3 c3_em4 c4_em1 c4_em2 c4_em3 c4_em4 c_camel c_dyer c_fish4 c_gasdr c_hold c_jinn c_roc c_saltm c_sweetm x_shell x_iceland x_lava x_melon x_flower x_lantern x_orrery b_tri b_foot b_amber b_leaf b_chick b_pot b_face b_dino b_mam x_king x_chen x_gold x_baigu x_zhen x_chang x_wugang x_sealm x_turtle x_shrimp g_xcape x_bill x_bundle x_cactus x_cart x_chest x_chesto x_coral x_fan x_field x_five x_flag x_fruit x_lamp x_mill x_mirror x_pole x_pound x_rockpile x_shard x_staff x_stele x_stone x_table x_touhu x_volcano x_volcano2 x_wlamp x_fan2 x_em1 x_em2 x_em3 x_em4 y_em1 z_em1 z_em2 w_em1 w_em2 t5_em1 t5_em2 t5_em3 t6_em1 t6_em2 t6_em3 t7_em1 t7_em2 t7_em3 t7_em4 x_palm x_sky5 x_altar x_barn x_cake x_cave x_dough x_huadeng x_hut x_inn x_lingshan x_manor x_mooncake x_moonhall x_museum x_palace x_seal x_shadow x_shopc x_sugar x_temple x_tower d_bighouse d_boath d_castle d_clockh d_fwork d_girlh d_inn3 d_inn4 d_inn5 d_inn6 d_juiceh d_lab d_mhut d_musich d_namerh d_pharh d_poth d_qcas d_rcas d_shoeh d_smelth d_soaph d_tailh x_fall g_xchan g_xdao g_xfu g_xpa g_xpearl v_farmer1 v_mason1 v_trader1 x_dianmu x_dragon x_gao x_lu x_mk1 x_ox x_puti x_tudi x_wukid x_yang x_yaoa x_yaob c_adhome c_alchh c_alihome c_cabin c_dentist c_dye c_fhome c_foundry c_furh c_glass c_home c_iceh c_inn2 c_inn3 c_inn4 c_inn5 c_inn6 c_lab c_lampsh c_music c_rich c_saltho c_school c_tailorh c_tent c_tool c_tower c_watch c_workh d_bakery d_candy d_hut d_inn1 d_inn2 d_jamh d_bell6d d_cloth d_ins1 d_ins3 d_oil d_raft6 d_sand d_silk d_snow6 d_spring6 d_stage6 d_stone d_wood6 d_wool g_dgogg g_dhorn6 g_dpan g_dspoon d_ins2 x_tie x_gui x_jia x_guanyin x_hong c_aunt c_scholar c_diver c_fisher c_jewel c_inn c0_em1 c0_em2 g_dshoe5 g_dclock4 c_optic c_scholar5 d_burn5 d_tag5 d_boxes5 d_shoe5 d_cotton d_shelf5 d_coal d_pot5 d_thorn d_hand4 d_glass4 d_tank4 d_stove4 d_fizz4 d_shard4 d_apple d_titr d_bulb d_mine d_cups g_croc g_cjar g_caxe g_cbell g_cmir g_cfur c_chalk c_jarA c_jarB c_shard c_bit6 d_stove d_scale4 d_bal4 d_mix d_well d_nails d_podium d_forge d_lily wardrobe bed barrel f_stove f_table f_shelf f_plant c_scale c_cyl c_gemt c_rock c_ruler c_wt c_sweet c_net c_sep c_gas3 c_saltp c_saltbag c_sesstall d_fdance0 d_fdance1 d_fdance2 d_fdance3 d_oak d_shroom d_lolly d_cane d_birch d_fern d_snowpine d_apl d_cottontree x_peach x_pinecn x_gui_tree x_bamboo x_willow x_taohua x_maple x_banana c_atom6 c_bell6 c_cave c_cliff c_door c_egg c_gate6 c_gear5 c_iceb c_jar c_jars c_kit c_lamps c_mirr c_mol6 c_oven c_ship c_stage c_sundial c_tile6 b_roset g_bseason u5_em6 b_nut b_pcone b_berry foe5_lightning foe5_golem mg_y_brake mg_y_cart mg_y_touhu mg_z_mill mg_z_pole mg_z_pound door_x1 door_x2 door_x3 door_x4 foe5_fire foe5_water foe5_wood foe5_earth mg_d6_rft mg_d6_snw mg_d6_spr ult_baima ult_wukong ult_bajie ult_shaseng bg5_1 bg5_2 bg5_3 foe4_wood foe4_earth foe4_lightning foe4_golem tx4_snow mg_d1_bal mg_d1_mix mg_d1_wgh mg_d2_met mg_d2_nail mg_d2_res mg_d3_blb mg_d3_det mg_d3_tit mg_d4_fiz mg_d4_het mg_d4_tnk mg_d5_fib mg_d5_lab mg_d5_soa b_toad5 b_turk5 b_cow b_frogm b_cone b_conex b_fount b_silver b_box b_feast b_plan b_letter door_dm1 door_dm2 door_dm3 door_dm4 door_dm5 door_dm6 foe4_fire foe4_water ult_gretel ult_henry ult_snow ult_elf bg4_1 bg4_2 bg4_3 bg4_4 bg4_5 bg4_6 mg_c3_echo mg_c3_gate mg_c3_jar mg_c4_lens mg_c4_rgb mg_c4_mir mg_c5_fly mg_c5_pack mg_c5_race mg_c6_atom mg_c6_mol mg_c6_tile b_cave b_locust b_wheat b_note g_bflute door_cm5 door_cm6 foe3_fire foe3_water foe3_wood foe3_earth foe3_lightning foe3_golem ult_sinbad ult_alibaba ult_aladin ult_ebony bg3_1 bg3_2 bg3_3 bg3_4 bg3_5 bg3_6 tx3_salt mg_c1_bal mg_c1_gem mg_c1_vol mg_c2_gas mg_c2_sep mg_c2_sug mg_b1_lunch mg_u1_bee mg_u1_paper mg_u1_pot mg_u2_gi mg_u2_sq mg_u2_st mg_u3_cro mg_u3_king mg_u3_tea mg_u4_cnt mg_u4_sg mg_u4_web mg_u5_fea mg_u5_for mg_u5_pat door_cm1 door_cm2 door_cm3 door_cm4 b_watermill b_sbridge b_hwagon c_cloth d_clothh b_well door_bm1 door_bm2 door_bm3 door_bm4 door_bm5 ult_thumb ult_duck ult_rabbit ult_piper bg2_1 bg2_2 bg2_3 bg2_4 bg2_5 foe2_fire foe2_water foe2_wood foe2_earth foe2_lightning foe2_golem d_fmc d_fboy d_fgirl d_fjman d_fhman d_fcond d_fwheel d_fpole d_fjuice d_fheart d_ftable d_fflag mg_ff_dance mg_ff_band mg_ff_cup mg_ff_all b_chefm b_teahouse b_kitch b_clockshop b_ghut b_hedge c_chick thumb b_toad b_perch b_ugly b_turkey b_swan rabbit b_queen piper b_ratking b_mech sinbad c_shah c_king c_carpet roc pun_elk pun_pian pun_elec c_jgas hasan alibaba chief aladin shade ebony sandk brass d_duck gretel witch henry rusty snow queen4 potty rosep elf namer giant4 d6_em4 wukong hunshi x_nimbus x_tang bailong bajie shaseng x_hu x_ling x_niu x_rabbit x_horse zhu tongbei boqin c_jliq c_jsol pun_ming y_em2 b_toadson minnow b_beetle b_mouse b_mole b_bee b_ant b_snail b_tadpole b_inn b_hole b_mudhouse b_hive b_mushhouse b_cake b_paper b_mill b_turkeykid b_duckma b_bduck b_wduck b_oldduck b_stork b_goose u1_em1 u1_em2 u1_em3 u1_em4 b_hen b_cottage b_manor b_ginger b_rooster b_cat b_farm b_nest b_postof b_card b_alice b_hatter b_hare b_cheshire u2_em1 u2_em2 u2_em3 u2_em4 b_mturtle b_dodo b_hathouse b_dormouse b_lizard b_duch b_rhole b_rhouse b_kitchen b_shellhut b_museum b_gate b_mayor b_ratdad b_mousedoc b_owl u3_em1 u3_em2 u3_em3 u3_em4 b_farmer b_hall b_pretzinn b_oldmill u4_em1 u4_em2 u4_em3 u4_em4 bg5_4 bg5_5 bg5_6 bg5_7 mg_w_rain mg_w_mirror mg_w_lamp mg_t5_seal mg_t5_rock mg_t5_boat mg_t6_fan mg_t6_cake mg_t6_bone mg_t7_rid mg_t7_pie mg_t7_orb door_x5 door_x6 door_x7 tx5_ice tx6_ash tx7_moon tx7_sky b_daisyt b_bigtulip b_tulip1 b_clover b_lily b_tulip2 b_tulip3 b_daisy b_daisy2 b_pots b_bell b_dew b_page b_fluff b_board b_egg b_reed b_hay b_iceberg b_worm b_teatable b_smile b_mushA b_mushB b_mushC b_mushD b_roseW b_roseR b_keysign b_croq b_clock b_cakes b_trilo b_ammo b_tusk g_bwing g_bcloak g_bwatch b_rat b_ferret b_hawk b_catg b_granary b_bell2 b_pretz b_night b_emp b_minis b_gardener b_clockm b_ranger b_dome u5_em1 u5_em2 u5_em3 u5_em4 u5_em5 b_ratbake b_ratpack b_ratprof b_ratflower b_ratguard'.split(' '),X7H={x_king:1.6,x_chen:1.38,x_gold:1.08,x_baigu:1.45,x_zhen:1.4,x_chang:1.5,x_wugang:1.5,x_sealm:1.22,x_shrimp:1.45,x_stele:1.6,x_dianmu:1.5,x_yang:1.42,x_lu:1.55,x_ox:1.45,x_gao:1.36,v_trader1:1.5,v_mason1:1.2,v_farmer1:1.36,x_dragon:1.5,x_tudi:1.3,x_puti:1.42,x_mk1:.9,x_wukid:1.2,x_yaoa:1.15,x_yaob:1.15,x_tie:1.45,x_gui:1.42,x_jia:1.38,x_guanyin:1.75,x_hong:1.12,c_aunt:1.42,c_scholar:1.42,c_diver:1.15,c_fisher:1.48,c_jewel:1.42,c_optic:1.38,c_scholar5:1.42,b_toad5:1.35,b_turk5:1.4,b_cow:1.4,b_frogm:.85,c_cloth:1.38,d_fmc:1.35,d_fboy:1.15,d_fgirl:1.25,d_fjman:1.42,d_fhman:1.3,d_fcond:1.28,b_chefm:1.42,c_chick:.95,c_sweetm:1.18,c_gasdr:1.18,c_saltm:1.3,c_dyer:1.18,c_hold:1.15,c_camel:1.45,c_roc:1.8,c_jinn:1.5,sinbad:1.25,c_king:1.25,c_shah:1.15,piper:1.15,b_toad:1.25,b_turkey:1.25,b_queen:1.25,b_ratking:1.25,b_mech:1.25,hasan:1.38,alibaba:1.38,aladin:1.2,ebony:1.3,henry:1.38,gretel:1.12,snow:1.25,pun_elk:1.25,pun_pian:1.8,rosep:1.2,wukong:1.3,hunshi:1.5,x_hunshi:1.5,x_tang:1.3,bailong:1.4,bajie:1.25,shaseng:1.24,x_hu:1.42,x_ling:1.45,x_niu:1.5,x_rabbit:1.35,x_horse:1.25,zhu:1.45,tongbei:1.1,boqin:1.38,c_jliq:1.4,c_jsol:1.45,pun_ming:1.15,b_toadson:1.25,b_beetle:1.1,b_mouse:1.05,b_mole:1.15,b_ant:1.1,b_snail:1.15,b_duckma:1.3,b_oldduck:1.15,b_stork:1.3,b_goose:1.2,b_turkeykid:1.05,b_hen:1.15,b_rooster:1.25,b_cat:1.15,b_card:1.2,b_alice:1.15,b_hatter:1.4,b_hare:1.25,b_cheshire:1.15,b_mturtle:1.15,b_dodo:1.3,b_lizard:1.25,b_duch:1.4,b_mayor:1.4,b_ratdad:1.15,b_mousedoc:1.15,b_owl:1.15,b_farmer:1.38,b_rat:1.12,b_ratbake:1.15,b_ratpack:1.12,b_ratprof:1.15,b_ratflower:1.12,b_ratguard:1.25,b_ferret:1.1,b_hawk:1.2,b_catg:1.15,b_night:0.95,b_emp:1.35,b_minis:1.38,b_gardener:1.38,b_clockm:1.35,b_ranger:1.42},X7SAME={d_spine:'d_snowpine',b_toad5:'b_toad',b_turk5:'b_turkey',c_roc:'roc',c_jinn:'c_jgas',x_hunshi:'hunshi'},X7PIC=k=>X7HAVE.includes(k)?`art/${k}.webp`:X7HAVE.includes(X7SAME[k])?`art/${X7SAME[k]}.webp`:null;
const at_=(x,y)=>[X+x,y],q=()=>save.quest;
/* ---------- 圖 ---------- */
const setPic=(k,src,h=1)=>{if(k.startsWith('tx_'))src=src.replace(/width%3D%22512%22%20height%3D%22512%22/,'width%3D%22384%22%20height%3D%22384%22');const i=new Image();/* 地面的 svg 直接貼會畫出格子外，蓋住旁邊的路，所以先轉成點陣圖 */if(k.startsWith('tx_')&&src.startsWith('data:image/svg'))i.onload=()=>{const c=document.createElement('canvas');c.width=c.height=384;c.getContext('2d').drawImage(i,0,0,384,384);const j=new Image();j.onload=()=>{if(PICS[k]&&PICS[k].img===i)PICS[k].img=j;};j.src=c.toDataURL('image/png');};i.src=src;PICS[k]={h,src,img:i};try{SPR.delete('pic:'+k);}catch(e){}};
const svg=(w,h,b)=>'data:image/svg+xml;utf8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w*2}" height="${h*2}">${b}</svg>`);
const O_='stroke="#fff" stroke-width="7" stroke-linejoin="round" paint-order="stroke"';
const roof=(y,c)=>`<path ${O_} fill="${c}" d="M20 ${y+34}Q60 ${y+30} 100 ${y-22}Q140 ${y+30} 180 ${y+34}Q172 ${y+44} 160 ${y+42}H40Q28 ${y+44} 20 ${y+34}Z"/><path d="M52 ${y+38}L96 ${y-10}M148 ${y+38}L104 ${y-10}M76 ${y+40}L98 ${y}M124 ${y+40}L102 ${y}" stroke="#0002" stroke-width="3"/>`;
const TMP={
 x_stone:svg(200,200,`<ellipse cx="100" cy="178" rx="78" ry="16" fill="#0002"/><path ${O_} fill="#8fa3b5" d="M34 176Q18 110 54 54Q82 12 118 22Q170 40 176 110Q182 160 166 176Z"/><path fill="#ffe27a" d="M106 26L92 70L112 96L94 134L108 174L118 134L104 98L124 72Z"/><g fill="#5d7284"><circle cx="66" cy="92" r="8"/><circle cx="70" cy="132" r="7"/><circle cx="142" cy="84" r="8"/><circle cx="146" cy="128" r="9"/></g><path d="M50 74Q64 40 92 34" stroke="#c9d8e4" stroke-width="7" fill="none" stroke-linecap="round"/>`),
 x_shopc:svg(260,260,`<path fill="#c98f5a" stroke="#6b4226" stroke-width="6" d="M40 130H220V230H40Z"/><path fill="#5a86b8" d="M30 50H230V110H30Z"/>`),
 x_fall:svg(260,260,`<path ${O_} fill="#7f9a76" d="M10 240Q0 150 34 96Q58 30 128 20Q204 26 226 96Q262 160 250 240Z"/><path fill="#5f7a5c" d="M40 230Q34 150 62 104Q80 140 70 230ZM196 230Q186 150 206 110Q232 160 226 230Z"/><path fill="#2f3f4c" d="M84 210V118Q128 62 176 118V210Z"/><path fill="#e9f8ff" opacity=".9" d="M88 64H172V216H88Z"/><g stroke="#9ad4f2" stroke-width="6" stroke-linecap="round"><path d="M102 70V206M122 66V212M142 70V204M160 68V210"/></g><ellipse cx="130" cy="222" rx="76" ry="20" fill="#8fd6f5"/><g fill="#fff"><circle cx="92" cy="216" r="12"/><circle cx="118" cy="222" r="14"/><circle cx="146" cy="220" r="13"/><circle cx="170" cy="214" r="11"/></g><g fill="#ff9dbd"><circle cx="40" cy="98" r="10"/><circle cx="56" cy="84" r="8"/><circle cx="214" cy="92" r="10"/></g>`),
 x_cave:svg(200,200,`<ellipse cx="100" cy="182" rx="80" ry="13" fill="#0002"/><path ${O_} fill="#5b4a72" d="M16 182L30 96L52 110L66 44L92 74L112 24L132 70L160 48L164 108L184 98L188 182Z"/><path fill="#150e22" d="M52 182Q48 96 102 92Q154 98 150 182Z"/><path fill="#efe6d0" d="M62 118L72 140L80 108ZM92 98L100 122L110 98ZM124 104L132 138L142 118Z"/><g fill="#ffb13d"><circle cx="38" cy="140" r="8"/><circle cx="166" cy="140" r="8"/></g><g fill="#7fd2ff"><circle cx="88" cy="150" r="5"/><circle cx="116" cy="162" r="5"/></g>`),
 x_peach:svg(200,240,`<ellipse cx="100" cy="226" rx="50" ry="10" fill="#0002"/><path ${O_} fill="#8a5a3a" d="M86 226Q98 180 84 140L104 146L118 134Q112 184 120 226Z"/><path ${O_} fill="#5fae5a" d="M100 20Q150 14 160 56Q198 74 176 116Q170 156 124 148Q98 166 72 148Q26 152 26 112Q4 74 42 56Q54 16 100 20Z"/><g fill="#ff9aa8"><circle cx="62" cy="80" r="15"/><circle cx="112" cy="56" r="15"/><circle cx="144" cy="100" r="16"/><circle cx="92" cy="116" r="15"/></g><g fill="#ffd0d4"><circle cx="58" cy="75" r="5"/><circle cx="108" cy="51" r="5"/><circle cx="139" cy="95" r="5"/><circle cx="88" cy="111" r="5"/></g>`),
 x_hut:svg(200,190,`<ellipse cx="100" cy="176" rx="82" ry="13" fill="#0002"/><path ${O_} fill="#a7a3ab" d="M30 174Q22 110 50 84H150Q178 110 170 174Z"/><g stroke="#77727e" stroke-width="4" fill="none"><path d="M36 128H70M130 122H168M48 100Q70 108 84 98M140 150H168M34 154H64"/></g><path ${O_} fill="#4f9e55" d="M14 92Q50 38 100 26Q150 38 186 92Q150 84 128 96Q100 84 72 96Q48 84 14 92Z"/><path d="M100 30V84M100 40L60 80M100 40L142 80" stroke="#2f7a3f" stroke-width="4"/><path fill="#3a2a24" d="M78 176V126Q100 104 122 126V176Z"/><path stroke="#7fc26a" stroke-width="4" d="M84 118V160M94 112V150M106 112V156M116 118V148"/>`),
 x_inn:svg(200,220,`<ellipse cx="100" cy="206" rx="84" ry="12" fill="#0002"/><path ${O_} fill="#f3e2c2" d="M36 204V128H164V204Z"/><path fill="#c4362c" d="M36 128H48V204H36ZM152 128H164V204H152ZM92 128H108V204H92Z"/>${roof(94,'#4d6f7e')}<path ${O_} fill="#f3e2c2" d="M56 92V54H144V92Z"/>${roof(26,'#4d6f7e')}<path fill="#8a4a2a" d="M66 60H92V82H66ZM108 60H134V82H108Z"/><path fill="#3a2a24" d="M60 204V152H84V204Z"/><path fill="#8a4a2a" d="M116 148H144V178H116Z"/><g fill="#ff4a3d"><circle cx="52" cy="142" r="9"/><circle cx="148" cy="142" r="9"/></g><circle cx="100" cy="6" r="0"/>`),
 x_temple:svg(200,200,`<ellipse cx="100" cy="186" rx="84" ry="12" fill="#0002"/><path ${O_} fill="#f4f0e6" d="M30 184V104H170V184Z"/>${roof(72,'#6d7580')}<circle cx="100" cy="148" r="28" fill="#3b3a44"/><circle cx="100" cy="148" r="28" fill="none" stroke="#b9b2a4" stroke-width="6"/><g fill="#ffd34a"><path d="M66 22l4 9 10 1-8 7 2 10-8-5-9 5 2-10-7-7 10-1zM100 8l4 9 10 1-8 7 2 10-8-5-9 5 2-10-7-7 10-1zM134 22l4 9 10 1-8 7 2 10-8-5-9 5 2-10-7-7 10-1z"/></g><path fill="#4f8a55" d="M16 184Q8 140 26 118Q44 140 36 184ZM164 184Q158 140 176 118Q192 142 184 184Z"/>`),
 x_table:svg(160,120,`<ellipse cx="80" cy="104" rx="66" ry="11" fill="#0002"/><path ${O_} fill="#9b98a4" d="M66 60H94V98H66Z"/><ellipse ${O_} cx="80" cy="54" rx="50" ry="20" fill="#bdbac4"/><path ${O_} fill="#a7a3ae" d="M10 78H36V102H10ZM124 78H150V102H124Z"/><circle cx="68" cy="46" r="10" fill="#ff9aa8"/><circle cx="86" cy="42" r="10" fill="#ffb3b8"/><circle cx="100" cy="50" r="9" fill="#ff9aa8"/>`),
 x_flag:svg(110,220,`<ellipse cx="34" cy="208" rx="26" ry="8" fill="#0002"/><path ${O_} fill="#8a5a3a" d="M30 206V14H38V206Z"/><path ${O_} fill="#ffc93c" d="M38 22L104 40L84 56L102 74L38 92Z"/><circle cx="60" cy="56" r="14" fill="#a8683a"/><circle cx="60" cy="59" r="9" fill="#ffd9b0"/><g fill="#3a2418"><circle cx="57" cy="57" r="2"/><circle cx="63" cy="57" r="2"/></g><path fill="#8d8794" d="M14 208Q16 190 34 190Q54 190 56 208Z"/>`),
 x_sugar:svg(200,210,`<ellipse cx="100" cy="196" rx="78" ry="12" fill="#0002"/><path ${O_} fill="#a8683a" d="M28 192V126H172V192Z"/><path fill="#8a5230" d="M28 150H172V158H28Z"/><path ${O_} fill="#d9b06a" d="M84 126V44Q100 32 116 44V126Z"/><g stroke="#8a5a3a" stroke-width="4"><path d="M92 60L48 30M92 84L40 66M108 60L152 28M108 84L160 64M100 44V6"/></g><g fill="#e2342c" stroke="#fff" stroke-width="2"><circle cx="50" cy="32" r="11"/><circle cx="66" cy="43" r="11"/><circle cx="42" cy="66" r="11"/><circle cx="60" cy="73" r="11"/><circle cx="150" cy="30" r="11"/><circle cx="134" cy="41" r="11"/><circle cx="158" cy="64" r="11"/><circle cx="140" cy="72" r="11"/><circle cx="100" cy="10" r="11"/><circle cx="100" cy="29" r="11"/></g><path ${O_} fill="#4a4652" d="M128 122H170Q168 144 149 144Q130 144 128 122Z"/><ellipse cx="149" cy="122" rx="21" ry="7" fill="#ffb84a"/>`),
 x_dough:svg(200,210,`<ellipse cx="100" cy="196" rx="78" ry="12" fill="#0002"/><path ${O_} fill="#c4362c" d="M22 66Q100 20 178 66L170 88H30Z"/><path d="M62 44L58 86M100 34V88M138 44L142 86" stroke="#fff3" stroke-width="10"/><path ${O_} fill="#b98048" d="M34 192V128H166V192Z"/><path fill="#7a4a2a" d="M34 88H42V130H34ZM158 88H166V130H158Z"/><g stroke="#e8d8b0" stroke-width="3"><path d="M62 128V96M100 128V90M138 128V96"/></g><g stroke="#fff" stroke-width="2"><circle cx="62" cy="94" r="12" fill="#ffd34a"/><path d="M52 108H72L68 124H56Z" fill="#e2342c"/><circle cx="100" cy="86" r="13" fill="#ffb3c4"/><path d="M88 101H112L108 122H92Z" fill="#3a6fd0"/><circle cx="138" cy="94" r="12" fill="#fff"/><path d="M128 108H148L144 124H132Z" fill="#2b2b33"/></g><g><circle cx="56" cy="152" r="9" fill="#3a6fd0"/><circle cx="78" cy="152" r="9" fill="#fff"/><circle cx="100" cy="152" r="9" fill="#ffd34a"/><circle cx="122" cy="152" r="9" fill="#2b2b33"/><circle cx="144" cy="152" r="9" fill="#e2342c"/></g>`),
 x_shadow:svg(260,230,`<ellipse cx="130" cy="214" rx="108" ry="14" fill="#0002"/><path ${O_} fill="#8a2f28" d="M22 210V70H238V210Z"/><path ${O_} fill="#c4362c" d="M10 74Q130 20 250 74L238 92H22Z"/><path fill="#ffd34a" d="M22 88H238V96H22Z"/><path fill="#fff1c4" d="M42 104H218V176H42Z"/><ellipse cx="130" cy="142" rx="70" ry="32" fill="#ffd98a" opacity=".8"/><g fill="#3a1f1a"><circle cx="96" cy="126" r="9"/><path d="M88 134H104L108 164H84ZM104 138L122 122L124 126L106 144Z"/><path d="M116 116L148 148L145 151L113 119Z"/><circle cx="164" cy="128" r="9"/><path d="M156 136H172L180 166H148Z"/><path d="M156 138Q134 128 140 112Q160 118 158 134Z"/></g><path fill="#5f1f1a" d="M22 180H238V210H22Z"/><g fill="#ff6a3d"><circle cx="30" cy="106" r="9"/><circle cx="230" cy="106" r="9"/></g>`),
 x_lamp:svg(80,200,`<ellipse cx="40" cy="190" rx="20" ry="6" fill="#0002"/><path ${O_} fill="#7a3b2a" d="M36 188V22H44V188Z"/><path ${O_} fill="#7a3b2a" d="M18 22H62V30H18Z"/><ellipse ${O_} cx="40" cy="62" rx="22" ry="26" fill="#ff4a3d"/><path d="M40 36V88M28 40Q22 62 28 84M52 40Q58 62 52 84" stroke="#ffb0a0" stroke-width="2" fill="none"/><path fill="#ffd34a" d="M30 32H50V40H30ZM30 84H50V92H30ZM37 92H43V108H37Z"/>`),
 x_bundle:svg(90,90,`<path ${O_} fill="#c9a04a" d="M16 78Q8 44 32 34Q24 16 38 14L45 28L54 12Q68 16 58 34Q84 46 74 78Z"/><path d="M32 34Q45 44 58 34" stroke="#8a5a24" stroke-width="5" fill="none"/>`),
 x_pinecn:svg(200,240,`<ellipse cx="100" cy="226" rx="48" ry="10" fill="#0002"/><path ${O_} fill="#8a5a3a" d="M88 226Q104 176 86 132Q74 96 96 62L112 68Q98 100 110 130Q128 176 116 226Z"/><g ${O_}><path fill="#3f8a5a" d="M24 128Q34 100 66 104Q100 98 104 124Q96 142 62 140Q32 144 24 128Z"/><path fill="#4a9a66" d="M92 96Q104 70 136 74Q176 72 180 96Q172 114 136 112Q100 116 92 96Z"/><path fill="#57ab72" d="M42 62Q52 28 94 24Q140 22 148 54Q140 74 96 72Q54 78 42 62Z"/></g>`),
 x_nimbus:svg(200,130,`<ellipse cx="100" cy="116" rx="70" ry="9" fill="#0002"/><path ${O_} fill="#ffd76a" d="M30 92Q6 88 12 66Q20 48 42 54Q48 26 78 30Q98 8 122 28Q156 20 162 50Q190 50 190 74Q188 94 164 92Z"/><path d="M44 74Q40 58 56 58Q70 60 66 74Q60 82 54 74M96 66Q92 46 110 46Q128 48 122 66Q114 76 106 66M146 78Q144 64 156 64Q168 66 164 78" fill="none" stroke="#e0a02a" stroke-width="6" stroke-linecap="round"/>`),
 x_five:svg(260,260,`<ellipse cx="130" cy="240" rx="112" ry="15" fill="#0002"/><path ${O_} fill="#8f9a7a" d="M14 238Q10 150 30 104Q42 82 56 108L66 150Q64 84 84 48Q98 30 108 54L116 130Q118 60 134 24Q148 10 156 34L160 132Q170 70 186 56Q202 48 206 74L204 154Q214 118 230 112Q246 112 246 140Q250 190 246 238Z"/><path d="M62 160Q58 200 66 226M114 140Q110 190 116 226M162 140Q166 190 162 226M206 160Q212 196 206 226" stroke="#6d7859" stroke-width="6" fill="none"/><g fill="#5f9e55"><circle cx="40" cy="116" r="13"/><circle cx="92" cy="62" r="14"/><circle cx="144" cy="38" r="13"/><circle cx="194" cy="74" r="13"/><circle cx="232" cy="130" r="12"/></g><rect x="118" y="86" width="30" height="42" rx="3" fill="#ffd34a" stroke="#fff" stroke-width="4"/><path fill="#2a1f22" d="M96 238Q96 196 130 194Q166 196 166 238Z"/>`),
 x_touhu:svg(180,200,`<ellipse cx="90" cy="184" rx="60" ry="11" fill="#0002"/><path ${O_} fill="#4f8f8a" d="M62 180Q34 156 46 128Q56 112 74 108V68H106V108Q124 112 134 128Q146 156 118 180Z"/><path d="M48 138H132M50 150H130" stroke="#d9b95a" stroke-width="5"/><g stroke="#8a5a3a" stroke-width="5" stroke-linecap="round"><path d="M84 74L66 14M94 74L100 8M100 74L128 20"/></g><g fill="#e2553d"><path d="M66 14l-10-4 6 14zM100 8l-7-7-2 15zM128 20l4-12-14 8z"/></g><circle cx="152" cy="168" r="15" fill="none" stroke="#e0a02a" stroke-width="7"/>`),
 x_cart:svg(220,170,`<ellipse cx="110" cy="154" rx="86" ry="11" fill="#0002"/><path ${O_} fill="#a8683a" d="M26 88H176L166 112H44Z"/><path d="M170 92L210 74M34 90L12 78" stroke="#7a4a2a" stroke-width="8" stroke-linecap="round"/><g ${O_}><path fill="#e8d3a0" d="M44 88Q36 52 66 48Q96 52 90 88Z"/><path fill="#dcc48a" d="M88 88Q82 48 112 44Q144 50 136 88Z"/></g><path d="M58 50L74 50M102 46L122 46" stroke="#b0443a" stroke-width="7" stroke-linecap="round"/><circle cx="104" cy="126" r="26" fill="#8a5a34" stroke="#fff" stroke-width="5"/><path d="M104 102V150M80 126H128M87 109L121 143M121 109L87 143" stroke="#d9b06a" stroke-width="4"/><path d="M152 112L156 148" stroke="#7a4a2a" stroke-width="7"/>`),
 x_fruit:svg(80,80,`<path ${O_} fill="#ff9aa8" d="M40 72Q8 62 12 34Q16 14 40 20Q64 14 68 34Q72 62 40 72Z"/><path d="M40 22Q34 44 40 70" stroke="#e2697c" stroke-width="3" fill="none"/><path fill="#5fae5a" d="M40 20Q48 4 66 8Q62 22 40 20Z"/>`),
 x_horse:svg(200,180,`<g ${O_}><path fill="#fff" d="M46 150V108Q40 78 74 74H124L142 34L160 28L172 52L160 62L152 104V150H138V118H72V150Z"/><path fill="#a8d8f5" d="M142 34Q122 40 124 74L140 70ZM46 90Q18 90 22 128Q36 112 48 116Z"/></g><circle cx="156" cy="46" r="4" fill="#2a2030"/><g fill="#dff1fb"><ellipse cx="58" cy="160" rx="28" ry="11"/><ellipse cx="144" cy="160" rx="28" ry="11"/></g><circle cx="146" cy="86" r="8" fill="#e63f3f"/>`),
 x_hunshi:svg(240,240,`<g ${O_}><path fill="#3b4a6e" d="M52 226L64 116Q120 84 176 116L188 226Z"/><path fill="#7f98b8" d="M78 98Q72 34 120 30Q168 34 162 98Q120 122 78 98Z"/><path fill="#2b2e3a" d="M70 60Q76 16 120 14Q164 16 170 60Q120 40 70 60Z"/><path fill="#c9d4de" d="M186 40Q236 20 226 96L204 146L190 140Z"/><path fill="#7a3b2a" d="M188 138L206 146L190 184L176 176Z"/></g><g stroke="#8fa3c8" stroke-width="5" fill="none"><path d="M66 132Q120 112 174 132M64 150Q120 130 176 150M62 168Q120 148 180 168M60 186Q120 166 182 186M57 204Q120 184 184 204"/></g><g fill="#fff"><circle cx="102" cy="68" r="9"/><circle cx="138" cy="68" r="9"/><path d="M100 90L106 104L112 92ZM128 92L134 104L140 90Z"/></g><g fill="#1b1424"><circle cx="104" cy="70" r="4"/><circle cx="136" cy="70" r="4"/></g><path d="M88 54L112 62M152 54L128 62" stroke="#1b1424" stroke-width="7" stroke-linecap="round"/>`),
};
for(const k in TMP)setPic(k,X7PIC(k)||TMP[k],X7PIC(k)&&X7H[k]||1);
/* 滿版背景：小遊戲 mg_<代號>（打開時才下載）、戰場 bg<冊>_<島>。DIM＝背景太亮，字會看不清楚時蓋一層顏色 */
{const DIM={d6_spr:'rgba(240,247,226,.55)',w_lamp:'rgba(34,24,66,.62)',w_mirror:'rgba(40,34,90,.42)',t7_orb:'rgba(10,16,54,.62)',t7_rid:'rgba(16,20,60,.3)',t6_bone:'rgba(40,26,60,.25)'},s0=j9Scene;
 j9Scene=function(key,g1,g2,title,hint,draw,down){const n='scene_'+key;if(X7HAVE.includes('mg_'+key)){if(!PICS[n])setPic(n,X7PIC('mg_'+key));const d0=draw;draw=(g,W,H,now,S)=>{if(!g._ol){g._ol=1;const f0=g.fillText;/* 換了背景圖後，白字加深色外框、深色字加米白外框，才看得清楚 */g.fillText=function(t,...a){const fc=g.fillStyle,wt=fc==='#ffffff',dk=!wt&&typeof fc==='string'&&/^#[0-9a-f]{6}$/.test(fc)&&parseInt(fc.slice(1,3),16)*.3+parseInt(fc.slice(3,5),16)*.59+parseInt(fc.slice(5,7),16)*.11<115;if((wt||dk)&&g.globalAlpha>.2){const s=g.strokeStyle,w=g.lineWidth,j=g.lineJoin;g.strokeStyle=wt?'rgba(58,34,20,.88)':'rgba(255,250,236,.9)';g.lineWidth=Math.max(3,(parseFloat((g.font.match(/([\d.]+)px/)||[])[1])||16)*.24);g.lineJoin='round';g.strokeText(t,...a);g.strokeStyle=s;g.lineWidth=w;g.lineJoin=j;}return f0.call(g,t,...a);};}if(DIM[key]&&picOK(n)){g.fillStyle=DIM[key];g.fillRect(0,0,W,H);}d0(g,W,H,now,S);};}const S=s0(key,g1,g2,title,hint,draw,down);if(X7HAVE.includes('mg_'+key)&&S&&S.T)S.T.className='mgT',S.T.style.cssText+=';left:42%;right:auto;width:max-content;transform:translateX(-50%);background:rgba(46,28,14,.78);padding:4px 14px;border-radius:14px;white-space:nowrap';return S;};}
window.X7BG=()=>{const k='bg'+BOOK+'_'+(save.x7i||1);if(!X7HAVE.includes(k))return null;if(!PICS[k])setPic(k,X7PIC(k));return picOK(k);};
/* 繪卷的圖：代號（例 d6_em4）加進 X7HAVE 就會用；打開繪卷時才下載 */
{const e0=j9Emaki;j9Emaki=function(t,L,d){L.forEach(p=>{if(p.img&&X7HAVE.includes(p.img)&&!PICS[p.img])setPic(p.img,X7PIC(p.img));});return e0(t,L,d);};}
/* 人物：先借猴子和老和尚的圖調色 */
const tintFrom=(k,src,filter,h=1)=>{if(X7HAVE.includes(k))return setPic(k,X7PIC(k),X7H[k]||h);
  PICS[k]=Object.assign({},PICS[src],{h});const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const g=c.getContext('2d');g.filter=filter;g.drawImage(i,0,0);setPic(k,c.toDataURL('image/png'),h);};i.src=src.includes('/')?src:PICS[src].src;};
const MK='j9/img/monkey.webp';
tintFrom('wukong','monkey','hue-rotate(18deg) saturate(1.7) brightness(1.06)');tintFrom('x_wukid','monkey','hue-rotate(18deg) saturate(1.7) brightness(1.06)',.8);
tintFrom('tongbei','monkey','grayscale(1) brightness(1.35)');tintFrom('x_mk1','monkey','brightness(1.1)',.72);tintFrom('x_mk2','monkey','hue-rotate(-14deg) brightness(.9)',.8);tintFrom('x_mk3','monkey','saturate(.6) brightness(1.15)',.8);
tintFrom('x_puti','j9_jiisan' in PICS&&PICS.j9_jiisan?'j9_jiisan':'v_monk','hue-rotate(80deg) saturate(.8)');tintFrom('x_tudi','v_farmer','saturate(1.1)',.8);tintFrom('v_farmer1','v_farmer','none');tintFrom('v_mason1','v_mason','none');tintFrom('v_trader1','v_trader','none');tintFrom('x_yaoa','mush','none');tintFrom('x_yaob','mush','none');tintFrom('x_dragon','sea_king','hue-rotate(20deg)');
PICS.hunshi=PICS.x_hunshi;PICS.maze_gate=PICS.x_cave;PICS.x_cave.mg=1.85;
/* ---------- 年級、題庫 ---------- */
GRADES.g7a=B4?{n:'第四冊・八年級下學期',s:'八年級下',sub:'理化',range:'第 1 章 化學反應'}:B3?{n:'第三冊・八年級上學期',s:'八年級上',sub:'理化',range:'第 1 章 基本測量'}:B2?{n:'第二冊・七年級下學期',s:'七年級下',sub:'生物',range:'第 1 章 新生命的誕生'}:{n:'第五冊・九年級上學期',s:'九年級上',sub:'理化＋地科',range:'第 1 章 直線運動'};
GCACHE.g7a=[];save.grade='g7a';
const ISL=save.x7i||1;   // 現在在第幾座島；第 2 座以後由 x7/i幾.js 蓋掉這裡的地圖和人物
if(ISL===1&&!B2)fetch('x7/c1.json?v=3').then(r=>r.json()).then(L=>{L.forEach(o=>{o.j=1;GCACHE.g7a.push(o);});setGrade('g7a',true);deck=[];}).catch(()=>{});
gradePick=()=>bookShelf();
Object.assign(X7C,{doneTxt:'花果山完成！搭海邊的筋斗雲去「鷹愁澗」',endTxt:'花果山完成！小猴子都回家了',slowTxt:'太慢了，瀑布的水把大家沖回岸邊…',bart:{5:'hunshi',0:'mush',1:'ink',2:'cloud',3:'mush',4:'ink'}});
/* ---------- 夥伴、魔王 ---------- */
GUEST.wukong={hero:'孫悟空',short:'悟空',atk:30,hp:105,spd:12,move:4,rng:1,atkName:'猴拳',ultName:'身外身法'};
GUEST.tongbei={hero:'通背猿猴',short:'猿猴',atk:17,hp:118,spd:8,move:3,rng:1,def:.85,atkName:'長臂勾拳',ultName:'老猴長嘯'};
FOE.hunshi={hero:'混世魔王',short:'魔王',move:2,rng:2,atk:28,hp:400,spd:7,layers:5};
J9BOSS.hunshi=1;HITFX.wukong='zap';HITFX.tongbei='earth';HITFX.hunshi='splash';
GEAR.xdao=['🔪','混世大刀',0,'攻擊 +50%、體力 +25%'];
{const g0=j9GearSt;j9GearSt=function(g,b){if(g==='xdao'){b.atk=Math.round(b.atk*1.5);b.hp=Math.round(b.hp*1.25);return;}return g0(g,b);};const s0=gearScore;gearScore=(g,e)=>g==='xdao'?70:s0(g,e);}
/* 各島的夥伴和寶物放在共用檔，換島以後裝備才不會不見 */
GUEST.boqin={hero:'鎮山太保劉伯欽',short:'伯欽',atk:19,hp:112,spd:9,move:3,rng:2,atkName:'虎叉突刺',ultName:'獵虎陷阱'};HITFX.boqin='earth';
GEAR.xfu=['🔱','獵虎鋼叉',0,'攻擊 +45%、體力 +30%'];
{const g0=j9GearSt;j9GearSt=function(g,b){if(g==='xfu'){b.atk=Math.round(b.atk*1.45);b.hp=Math.round(b.hp*1.3);return;}return g0(g,b);};const s0=gearScore;gearScore=(g,e)=>g==='xfu'?72:s0(g,e);}
GUEST.baima={hero:'白龍馬',short:'白馬',atk:22,hp:120,spd:13,move:5,rng:1,atkName:'後腿一踢',ultName:'龍形再現'};HITFX.baima='splash';PICS.baima=Object.assign({},PICS.x_horse);
GUEST.bajie={hero:'豬八戒',short:'八戒',atk:26,hp:150,spd:7,move:3,rng:1,def:.85,atkName:'九齒釘耙',ultName:'天蓬大甩耙'};HITFX.bajie='wood';
GEAR.xpa=['⚒️','九齒釘耙',0,'攻擊 +55%、體力 +20%'];
{const g0=j9GearSt;j9GearSt=function(g,b){if(g==='xpa'){b.atk=Math.round(b.atk*1.55);b.hp=Math.round(b.hp*1.2);return;}return g0(g,b);};const s0=gearScore;gearScore=(g,e)=>g==='xpa'?76:s0(g,e);}
GUEST.shaseng={hero:'沙悟淨',short:'沙僧',atk:21,hp:140,spd:8,move:3,rng:2,def:.9,atkName:'降魔寶杖',ultName:'流沙陷落'};HITFX.shaseng='earth';
GEAR.xcape=['🧥','月光披風',0,'攻擊 +65%、體力 +45%'];
GEAR.xding=['🟢','定風珠',0,'攻擊 +45%、體力 +45%'];
GEAR.xpearl=['🔮','龍宮明珠',0,'攻擊 +45%、速度 +3'];
GEAR.xchan=['🌙','降魔寶杖',0,'攻擊 +45%、體力 +40%'];
{const g0=j9GearSt;j9GearSt=function(g,b){if(g==='xcape'){b.atk=Math.round(b.atk*1.65);b.hp=Math.round(b.hp*1.45);return;}if(g==='xding'){b.atk=Math.round(b.atk*1.45);b.hp=Math.round(b.hp*1.45);return;}if(g==='xpearl'){b.atk=Math.round(b.atk*1.45);b.spd=(b.spd||0)+3;return;}if(g==='xchan'){b.atk=Math.round(b.atk*1.45);b.hp=Math.round(b.hp*1.4);return;}return g0(g,b);};const s0=gearScore;gearScore=(g,e)=>g==='xchan'||g==='xpearl'||g==='xding'||g==='xcape'?80:s0(g,e);}
const LAY5=[1,2,3,4,5].map(n=>'每秒 '+n*2+' 公尺');
{const b0=j9BossAct;j9BossAct=function(e){if(e.kind!=='hunshi')return b0(e);
  const step=(e.step=(e.step||0)+1)%3;
  if(step===1)tip('hun1','混世魔王越衝越快，速度越大越打不動。每答對一題，速度就減少 2，減到 0 他會暈倒，趁機全力攻擊！悟空的雷也剋他的水！');
  if(step)return false;
  if((e.layers||0)<5){e.layers=(e.layers||0)+1;popup(e.x,e.y,'加速！'+LAY5[e.layers-1],'#8be0ff',true);}
  alive('P').forEach((p,i)=>{if(md(p,e)<=2){hit(p,Math.round(st(p).hp*.12));addFx('impact',p.x,p.y,i*60,500,{c:'#8be0ff',shake:14});}});
  SFX.hit();busy=performance.now()+900;setMsg('混世魔王加速衝刺：身邊 2 格的人都受傷，速度又變快了！');return true;};
 const c0=j9Cool;j9Cool=function(b){if(LV&&LV.kind==='hunshi'&&!b){const e=units.find(u=>u.alive&&u.kind==='hunshi');if(e&&e.layers>0){popup(e.x,e.y,'減速！'+(e.layers>1?LAY5[e.layers-2]:'停下來了'),'#ffe46b',true);breakShield(e,1);}return;}return c0(b);};
 const h0=j9Heat;j9Heat=function(){const b=units.find(u=>u.alive&&u.kind==='hunshi');return b?`　魔王速度：${b.layers?LAY5[b.layers-1]:'0，快打！'}`:h0();};}
/* ---------- 關卡 ---------- */
const WK=['lightning',4,8,'wukong'],TB=['earth',2,8,'tongbei'];ALL5.length=0;ALL5.push(RED,WK);
const Z=[[['grass',2,6,4,8],['rock',5,4,6,5],['water',0,1,1,3],['grass',5,7,7,9],['rock',2,2,3,3]],
 [['water',2,0,5,3],['rock',0,2,1,5],['rock',6,2,7,5],['grass',0,7,2,9],['mud',3,4,4,5]],
 [['rock',0,0,2,1],['grass',3,3,5,5],['grass',0,6,3,9],['soil',5,6,7,8],['rock',6,1,7,3]],
 [['water',6,3,7,6],['grass',0,2,2,4],['soil',2,6,5,8],['rock',3,1,4,1],['mud',0,8,1,9]]];
const L1=[
 {name:'石頭裡蹦出來',goal:'all',brave:2,soft:.55,tip:'石猴（雷）加入！火剋木，小紅帽先打木屬性的小妖。土屬性小妖剋雷，石猴別硬碰。',h:[RED,WK],e:[m('wood',3,4),m('water',5,3)],obs:['2,5'],z:Z[0]},
 {name:'跳進水簾洞',goal:'escape',exit:['3,0','4,0'],n:26,brave:2,soft:.65,tip:'26 次行動內讓小紅帽穿過瀑布。不必打倒每個小妖！',h:[RED,WK],e:[m('wood',1,4),m('water',6,4),m('earth',3,2)],obs:['2,5','5,2'],traps:['3,5','4,3'],z:Z[1]},
 {name:'三更後門',goal:'pages',pages:['0,3','7,4','2,1','5,0'],n:22,itemName:'口訣',brave:1.8,soft:.75,tip:'走到口訣上結束行動就能撿起。別讓小妖把口訣踩爛！',h:[RED,WK],e:[m('wood',1,4),m('earth',5,4),m('water',3,2)],obs:['2,3','5,3'],traps:['3,5','1,2'],z:Z[2]},
 {name:'守住猴子猴孫',goal:'survive',n:14,winText:'小猴子一隻都沒少！',brave:1.6,soft:.9,tip:'撐過 14 次行動。悟空跑得快，讓他去擋衝過來的小妖。',h:[RED,WK],e:[m('water',1,3),m('earth',6,3),m('wood',3,2)],waves:[[m('water',0,0),m('wood',7,0)]],obs:['1,6','6,6'],z:Z[0]},
 {name:'身外身法',goal:'all',brave:1.35,soft:1.1,tip:'悟空學會拔毛變小猴了！必殺技能打一大片，先存滿能量。',h:[RED,WK,TB],e:[m('water',1,2),m('water',4,2),m('wood',2,4),['earth',5,3,'golem']],waves:[[m('water',1,0),m('wood',6,0),m('fire',3,0)]],obs:['3,3','4,4'],traps:['2,5','5,5'],z:Z[3]},
 {name:'混世魔王',goal:'kill',kind:'hunshi',bossHp:330,deploy:true,brave:1.35,soft:1,tip:'魔王衝得越快越打不動，答對一題就減速。他是水屬性，怕悟空的雷。',h:[RED,WK,TB],e:[m('wood',1,3),m('wood',6,3),['water',4,1,'hunshi']],obs:['0,4','7,5','3,5'],traps:['2,5','5,5'],z:Z[3]}];
L1.forEach((d,i)=>{LEVELS[i]=d;});
const T1=[
 [['小紅帽','這顆石頭……在動？'],['系統','轟！仙石裂開，一道金光衝上天。一隻小猴子從石頭裡跳了出來。'],['石猴','哇！這裡是哪裡？你頭上那塊紅紅的可以吃嗎？'],['小紅帽','不可以。你剛剛咻一下就跳到我面前，好快！'],['石猴','我繞著山跑了一大圈才停下來喔！'],['小紅帽','跑一大圈又回到石頭旁邊……路徑長很大，位移是零。'],['石猴','位移是什麼？可以吃嗎？'],['小妖','喂！那顆石頭是我們大王先看到的！把猴子交出來！']],
 [['小猴子','水簾後面有什麼呀？'],['通背猿猴','誰敢穿過瀑布，再平安出來，我們就拜他為王！'],['石猴','我進去！我進去！'],['小紅帽','等一下，先丟一顆石頭，數幾秒聽到水聲，就知道瀑布有多高……'],['石猴','（已經跳了）啊——越——來——越——快——'],['小紅帽','……對，那就是自由落體。'],['小妖','瀑布是我們的！不准過去！'],['小紅帽','26 次行動內衝過瀑布！']],
 [['菩提祖師','悟空，你到底有沒有在聽課？'],['系統','祖師拿戒尺在悟空頭上敲了三下，背著手走進後門，把門關上了。'],['孫悟空','我懂了！敲三下是三更，背著手走後門，是要我半夜從後門去找他！'],['小紅帽','半夜三更怎麼看時間？'],['孫悟空','看院子裡那個擺來擺去的鐘擺，擺長不變，每一下的時間都一樣。'],['孫悟空','（半夜三更）師父，門果然沒鎖！'],['菩提祖師','算你聰明。這是筋斗雲的口訣……咦？風把口訣吹走了！'],['小妖','嘿嘿，撿到了！這紙拿來包桃子剛好！'],['孫悟空','那是我的作業！一張都不能少！']],
 [['小猴子','大王！你終於回來了！有妖怪天天來抓我們！'],['孫悟空','俺老孫才去念書幾年，就有人敢欺負我的猴子？'],['小紅帽','你從那麼遠的地方，多久就飛回來了？'],['孫悟空','一眨眼！'],['小紅帽','十萬八千里除以一眨眼……這個平均速率我不想算。'],['小妖','我們是混世魔王的手下！猴子又小又慢，跑不掉的！'],['孫悟空','小紅孩兒，守住，一隻猴子都不准少！'],['小紅帽','我叫小紅帽。']],
 [['小妖','大王說了，我們人多，他只有一隻猴子！'],['孫悟空','一隻？看好了！'],['系統','悟空拔下一把毫毛，放進嘴裡嚼碎，往空中一吹：「變！」'],['孫悟空','變成一百隻小猴子！'],['小紅帽','他們起跑好慢，怎麼一下子就變這麼快？'],['孫悟空','每過一秒就多快一點，這招叫……'],['小紅帽','叫加速度。'],['孫悟空','叫身外身法！'],['通背猿猴','老猴我也來幫忙！']],
 [['混世魔王','哪個是水簾洞洞主？出來！'],['孫悟空','這麼大的眼睛，看不見俺老孫？'],['混世魔王','哈哈哈！你身高不到四尺，手裡連兵器都沒有，也敢來找我？'],['通背猿猴','大王小心，他一衝起來，每一秒都比上一秒更快！'],['小紅帽','那就讓他的加速度變成負的！答對一題，他就慢一點。'],['小紅帽','速度減到零，他就會停下來發暈。'],['孫悟空','小紅孩兒，你來踩煞車，我來打！'],['小紅帽','小、紅、帽！']]];
T1.forEach((t,i)=>{TALK[i]=t;});
/* ---------- 地圖 ---------- */
const W=34,HH=30,G=[];
const hs=(x,y,k=0)=>{let n=(x*374761393+y*668265263+k*2147483647)|0;n=(n^(n>>>13))*1274126177|0;return((n^(n>>>16))>>>0)/4294967296;};
for(let y=0;y<HH;y++){G.push([]);for(let x=0;x<W;x++){const dx=(x-16.5)/15.4,dy=(y-14.6)/13.4,a=Math.atan2(dy,dx),r=1+.1*Math.sin(3*a+.7)+.07*Math.sin(5*a+2)-.05*Math.cos(2*a);G[y].push(Math.hypot(dx,dy)<r*.97&&x>0&&y>0&&x<W-1&&y<HH-1?'.':'~');}}
const set=(x,y,c)=>{if(G[y]&&G[y][x]!==undefined)G[y][x]=c;},land=(x,y)=>G[y]&&G[y][x]&&G[y][x]!=='~';
const near_=(x,y,r)=>{for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(!land(x+i,y+j))return true;return false;};
for(let y=22;y<HH;y++)for(let x=0;x<W;x++)if(land(x,y)&&(near_(x,y,1)||(near_(x,y,2)&&hs(x,y)<.7)))set(x,y,'s');
for(let y=0;y<6;y++)for(let x=0;x<W;x++)if(land(x,y)&&(y<4||hs(x,y,3)<.45))set(x,y,'R');
// 溪流：從水簾洞流到東南邊的海
[[15,8],[16,8],[17,8],[17,9],[18,9],[18,10],[18,11],[19,11],[19,12],[19,13],[20,13],[20,14],[20,15],[21,15],[21,16],[22,16],[22,17],[23,17],[24,17],[24,18],[25,18],[26,18],[27,18],[27,19],[28,19],[29,19],[30,19],[31,19],[32,19]].forEach(([x,y])=>set(x,y,'~'));
const road=pts=>{for(let i=1;i<pts.length;i++){let [x,y]=pts[i-1];const [a,b]=pts[i];set(x,y,'-');while(x!==a||y!==b){x+=Math.sign(a-x);if(x===a)y+=Math.sign(b-y);set(x,y,'-');}}};
const seg=(x0,y0,x1,y1)=>{for(let y=Math.min(y0,y1);y<=Math.max(y0,y1);y++)for(let x=Math.min(x0,x1);x<=Math.max(x0,x1);x++)set(x,y,'-');};
seg(15,13,15,26);seg(13,13,15,13);seg(13,10,13,13);seg(13,10,14,10);            // 海灘 → 廣場 → 瀑布
seg(5,16,15,16);seg(5,11,5,16);seg(5,11,9,11);                                  // 往西：仙石
seg(15,13,26,13);seg(26,9,26,13);seg(24,9,26,9);                                // 過溪往東：三星洞
seg(12,20,19,20);seg(12,21,18,21);                                              // 廣場
seg(5,20,12,20);seg(5,20,5,23);seg(5,23,8,23);                                  // 西南：水臟洞
seg(19,20,25,20);seg(25,20,25,23);seg(22,23,25,23);                             // 東南：小妖營地
/* ---------- 人、房子、東西 ---------- */
const bt=[[9,11],[14,10],[24,9],[15,15],[22,23],[8,23]];
BATTLE.length=0;bt.forEach(([x,y])=>BATTLE.push(at_(x,y)));
const DEC=[{art:'x_stone',n:2,x:8,y:9},{art:'x_fall',n:3,x:17,y:7},{art:'x_flag',n:1,x:13,y:19,w:1.9},{art:'x_flag',n:1,x:17,y:19,w:1.9},{art:'x_table',n:1,x:18,y:18,w:3},{art:'x_table',n:1,x:7,y:18,w:3},{art:'x_flag',n:1,x:24,y:22,w:1.9},{art:'x_nimbus',n:1,x:12,y:26,w:2},{art:'x_shadow',n:2,x:9,y:22},{art:'x_sugar',n:1,x:13,y:24,w:2.9},{art:'x_dough',n:1,x:17,y:24,w:3},{art:'x_lamp',n:1,x:14,y:22,w:1.35},{art:'x_lamp',n:1,x:16,y:22,w:1.35},{art:'x_lamp',n:1,x:11,y:22,w:1.35},{art:'x_lamp',n:1,x:20,y:21,w:1.35},{art:'x_lamp',n:1,x:14,y:17,w:1.35},{art:'x_lamp',n:1,x:16,y:17,w:1.35},{art:'x_shopc',n:1,x:22,y:22,w:3.2}].map(d=>({...d,x:X+d.x,kind:'j9d'}));
HOUSES.length=0;HOUSES.push(
 {x:X+11,y:19,name:'悟空的石屋',art:'x_hut',bed:1,find:[{gold:20,text:'石碗底下壓著幾枚銅錢。'}]},
 {x:X+20,y:19,name:'仙桃客棧',art:'x_inn',inn:1,who:'xinn',find:[]},
 {x:X+27,y:8,name:'三星洞道觀',art:'x_temple',who:'xputi',find:[{item:'glass',text:'香爐旁邊有一個沙漏。'}]},
 {x:X+8,y:15,name:'猿猴長老家',art:'x_hut',who:'xold',find:[{item:'eraser',text:'石架上有一個橡皮擦。'}]});
HOUSES.forEach(h=>set(h.x-X,h.y,'H'));
Object.assign(FOLK,{xinn:{name:'客棧老闆娘',art:'v_inn1'},xputi:{name:'菩提祖師',art:'x_puti'},xold:{name:'通背猿猴',art:'tongbei'}});
Object.assign(FACE,{'石猴':'x_wukid','孫悟空':'wukong','通背猿猴':'tongbei','菩提祖師':'x_puti','混世魔王':'hunshi','小猴子':'x_mk1','小妖':'x_yaoa','土地公':'x_tudi','東海龍王':'x_dragon','客棧老闆娘':'v_inn1','打鐵猴':'x_mk2','擺攤猴':'x_mk3','馬元帥':'x_mk2','流元帥':'x_mk3','天馬':'x_horse','判官':'j_banto','偷吃猴':'x_mk1','糖葫蘆伯':'v_farmer1','麵人師傅':'v_mason1','皮影戲團長':'v_trader1','放桃子的小猴':'x_mk1'});
NPCS.length=0;NPCS.push({id:'smith',name:'打鐵猴',x:X+16,y:19,col:'#8a5a3a'},{id:'shop',name:'擺攤猴',x:X+20,y:23,col:'#b98a4a'});
if(!B2)PICS.smith=PICS.x_mk2,PICS.shop=PICS.x_mk3,setTimeout(()=>{PICS.smith=PICS.x_mk2;PICS.shop=PICS.x_mk3;['smith','shop'].forEach(k=>SPR.delete('pic:'+k));},1500);
const day=(k,g)=>j9Reward(k,g);
const W1=[
 {name:'偷吃猴',art:'x_mk1',x:14,y:18,act:()=>peach()},
 {name:'馬元帥',art:'x_mk2',x:11,y:16,act:()=>horse()},
 {name:'流元帥',art:'x_mk3',x:19,y:14,act:()=>cloudRide()},
 {name:'判官',art:'j_banto',x:23,y:13,act:()=>judge()},
 {name:'東海龍王',art:'x_dragon',x:20,y:25,act:()=>dragon()},
 {name:'土地公',art:'x_tudi',x:7,y:20,act:()=>tudi()},
 {name:'放桃子的小猴',art:'x_mk1',x:11,y:12,act:()=>micro()},
 {name:'背書猴',art:'x_mk3',x:26,y:11,say:['位移除以時間是平均速度，路徑長除以時間是平均速率……師父追我用的是速度還是速率？','我從道觀走到廁所再走回來，位移是零。所以我跟師父說，我根本沒有離開過。']},
 {name:'曬太陽的老猴',art:'tongbei',x:10,y:24,say:['我躺在這裡一整天，x–t 圖就是一條水平線，多漂亮。','年輕時我跑得可快了。現在嘛，我的加速度都是負的。']},
 {name:'糖葫蘆伯',art:'v_farmer1',x:14,y:23,act:()=>sugar()},
 {name:'麵人師傅',art:'v_mason1',x:18,y:24,act:()=>dough()},
 {name:'皮影戲團長',art:'v_trader1',x:9,y:23,act:()=>shadow()},
 {name:'數猴子的小妖',art:'x_yaoa',x:20,y:22,say:['一隻、兩隻、三隻……猴子一直動，數不完啦！大王說數錯要扣薪水。','我其實不想抓猴子，我只是來應徵的。']}];
WALKERS.length=0;WALKERS.push(...W1.map(w=>({...w,x:X+w.x})));wander=null;
CHESTS.length=0;CHESTS.push(...[[12,7,{gold:40}],[10,7,{item:'pie',q:1}],[29,11,{gold:60,q:1}],[28,21,{item:'eraser'}],[5,18,{item:'glass',q:1}],[19,27,{gold:50}]].map(([x,y,o])=>({x:X+x,y,...o})));
const PE=[[7,13],[22,10],[27,16]].map(([x,y],i)=>({kind:'xpeach',i,x:X+x,y,name:'仙桃'}));
for(const l of [typeof NOTES!=='undefined'?NOTES:[]])l.length=0;
/* 迷宮：用第一座茶室迷宮的路上下顛倒，牆換成岩石 */
{const M0=MAZES.find(m=>m.id==='m5');MAZES.length=0;
MAZES.push({id:'x1',name:'水臟洞',gate:5,wall:'R',gn:'看門石妖',gear:'xdao',who:'wukong',loot:[{gold:120},{item:'pie'},{gold:180}],easy:1,party:4,spot:at_(5,22),map:M0.map.slice().reverse(),
 intro:[['孫悟空','這就是混世魔王的老巢「水臟洞」？好臭！'],['通背猿猴','小猴子都被關在裡面。洞裡有一道石門，要答對石碑上的題目才會開。'],['小紅帽','水臟洞……那怎麼不洗一洗？'],['孫悟空','洗乾淨就變成水簾洞了。那是我家。'],['通背猿猴','最深處放著魔王的備用大刀，搶過來，他就少一把兵器！']],
 end:[['小猴子','大王！我們得救了！'],['孫悟空','都回家去，今天桃子吃到飽！'],['小紅帽','外面那個腳步聲……魔王回來了！']]});}
const XQ=[['從洞口走到洞底，再走回洞口，位移是多少？','0',['洞的長度','洞長的兩倍','洞長的一半'],'回到出發點，位移是 0。'],
 ['10 秒走了 50 公尺，平均速率是多少？','5 公尺／秒',['500 公尺／秒','40 公尺／秒','0.2 公尺／秒'],'50÷10＝5。'],
 ['每單位時間內速度的變化量，叫做什麼？','加速度',['位移','路徑長','平均速率'],'加速度＝速度變化÷時間。'],
 ['石頭自由落下時，速度會怎麼變？','越來越大',['越來越小','固定不變','一直是 0'],'自由落體是等加速度運動，速度越來越大。'],
 ['x–t 圖上的水平線，表示物體怎麼樣？','靜止',['等速前進','越來越快','自由落下'],'位置沒有改變，就是靜止。']];
{const u0=j9MazeUse,d0=j9MazeDraw;if(X7HAVE.includes('door_x1'))setPic('door_x1',X7PIC('door_x1'));
j9MazeUse=function(o,S,done){if(!mz||mz.id!=='x1')return u0(o,S,done);
 if(o.kind==='ldoor')return say([['石門','石門上的水波紋嘩啦嘩啦地流，推也推不開。附近應該有一塊石碑。']]);
 if(o.used)return say([['石碑','石碑在發光，石門已經開了。']]);
 const c=XQ[Math.floor(Math.random()*XQ.length)];
 say([['石碑',c[0]]],shuffle([c[1],...c[2]]).map(a=>[a,()=>{if(a===c[1]){S.light=1;done('系統','答對了！'+c[3]+'\n轟隆隆……石門打開了。');}else{SFX.no();say([['石碑','石碑噴了你一臉水。'+c[3]+'再試一次。']]);}}]));};
j9MazeDraw=function(o,cx,cy,h,v,bob,bubble,label){if(!mz||mz.id!=='x1')return d0(o,cx,cy,h,v,bob,bubble,label);
 if(o.kind==='ldoor'&&picOK('door_x1')&&prop('door_x1',cx,cy+v*.85,h*2.1)){label('水臟洞的石門',cx,cy+v*.75);return;}
  if(o.kind==='ldoor'){ctx.globalAlpha=.9;R('#dff4ff',cx-h*.6,cy-h*1.3,h*1.2,h*1.4);ctx.globalAlpha=1;for(let i=0;i<5;i++)R('#8fd0f0',cx-h*.52+i*h*.24,cy-h*1.25+((performance.now()/4+i*37)%(h*.7)),h*.08,h*.5);label('水門',cx,cy+v*.75);return;}
 R('#77727e',cx-h*.36,cy-h*1.1,h*.72,h*1.15);R('#a7a3ae',cx-h*.28,cy-h*1.02,h*.56,h*.9);for(let i=0;i<4;i++)R(o.used?'#ffe27a':'#5d5866',cx-h*.18,cy-h*(.9-i*.2),h*.36,h*.07);
 if(!o.used)bubble(cx,cy-h*1.6+bob,'！','#c4122f');label('石碑',cx,cy+v*.75);};}
/* 樹和花：成片的桃林，不沿著島邊排一圈 */
{const busy=new Set();const keep=(x,y,r=1)=>{for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)busy.add((x+i)+','+(y+j));};
 bt.forEach(([x,y])=>keep(x,y));HOUSES.forEach(h=>keep(h.x-X,h.y));NPCS.forEach(n=>keep(n.x-X,n.y));W1.forEach(w=>keep(w.x,w.y,2));CHESTS.forEach(c=>keep(c.x-X,c.y));PE.forEach(p=>keep(p.x-X,p.y));MAZES.forEach(m=>keep(m.spot[0]-X,m.spot[1]));
 DEC.forEach(d=>{for(let j=0;j<d.n;j++)for(let i=0;i<d.n;i++)keep(d.x-X-i,d.y-j);});
 const grove=[[9,18,2.2],[24,15,2.4],[29,14,2.2],[11,8,1.8],[21,7,2.2],[3,16,1.6],[23,10,1.8],[30,17,1.5],[17,17,1.4],[27,25,1.6],[8,25,1.6],[21,17,1.4],[8,13,1.5],[11,12,1.3],[17,12,1.5],[24,11,1.6],[30,12,1.6],[7,18,1.3],[28,18,1.6],[19,16,1.3],[13,6,1.6],[23,6,1.6],[22,21,1.3],[3,21,1.4]];
 for(let y=5;y<HH;y++)for(let x=0;x<W;x++){if(G[y][x]!=='.'||busy.has(x+','+y))continue;const road1=[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>G[y+b]&&G[y+b][x+a]==='-');
  const ing=grove.some(([a,b,r])=>Math.hypot(x-a,y-b)<=r),k=hs(x,y,5);
  if(ing&&!near_(x,y,1)&&k<.62&&!(road1&&k>.25))set(x,y,k<.44?'T':'A');else if(k>.8)set(x,y,'f');else if(k>.72&&!road1)set(x,y,'g');else if(k<.03&&!road1)set(x,y,'R');}
 // 走不到的草地補通：把擋住的樹拿掉
 const pass=c=>c&&!'~THRSA'.includes(c),sol=new Set();DEC.forEach(d=>{for(let j=0;j<d.n;j++)for(let i=0;i<d.n;i++)sol.add((d.x-X-i)+','+(d.y-j));});
 X7C.solid=new Set([...sol].map(s=>{const [a,b]=s.split(',');return (+a+X)+','+b;}));}
WMAP=G.map(r=>r.join(''));WOX=-X;WOY=0;WW=W;WH=HH;VMAP=WMAP.slice();VOX=WOX;VOY=WOY;ISLID=null;ISLm=null;
window.X7PICK=PE.map(p=>[p.x,p.y]);
j9Solid=(x,y)=>!mz&&!room&&X7C.solid.has(x+','+y);isleClosed=()=>false;
j9TreeKey=function(x,y){if(room||mz)return null;return tile(x,y)==='T'?'x_peach':null;};
objects=function(){if(mz)return mazeObjs();if(room)return roomObjs();
 const o=NPCS.map(n=>({...n,kind:'npc'}));BATTLE.forEach(([x,y],i)=>{if(!cleared(i))o.push({x,y,kind:'battle',i});});
 HOUSES.forEach(h=>o.push({...h,kind:'house'}));o.push(...walkers());MAZES.forEach((m,i)=>o.push({x:m.spot[0],y:m.spot[1],kind:'maze',i}));
 CHESTS.forEach((c,i)=>o.push({...c,kind:'chest',i}));DEC.forEach(d=>o.push({...d}));
 if(q().xpeach===1)PE.forEach(p=>{if(!q()['xpe'+p.i])o.push({...p});});return o;};
{const h0=homeDraw;homeDraw=h0;const m0=mazeDraw;mazeDraw=function(o,cx,cy,h,v,bob,bubble,label){if(o.kind==='xpeach'){O('#0002',cx,cy+v*.2,h*.3,v*.16);prop('x_fruit',cx,cy+v*.2+bob*.4,h*.7);bubble(cx,cy-h*1+bob,'？','#2f7de1');label('仙桃',cx,cy+v*.7);return;}return m0(o,cx,cy,h,v,bob,bubble,label);};}
const X7M={偷吃猴:()=>q().xpeach===2?'':q().xpeach===1&&[0,1,2].every(i=>q()['xpe'+i])?'！':'？',馬元帥:()=>q().xhorse?'':'？',流元帥:()=>q().xcloud?'':'？',判官:()=>q().xjudge?'':'？',東海龍王:()=>cleared(5)&&!q().xstaff?'！':'',放桃子的小猴:()=>q().xmicro?'':'？',糖葫蘆伯:()=>q().xsugar?'':'？',麵人師傅:()=>q().xdough?'':'？',皮影戲團長:()=>q().xshadow?'':'？'};
j9SQMark=o=>o&&X7M[o.name]?X7M[o.name]():'';questMark=id=>'';
J9DI.x_stone=()=>say([['小紅帽',cleared(0)?'石頭裂成兩半，裡面空空的。裂開的那一刻，悟空的速度從零變到好快，那就是加速度。':'這顆石頭熱熱的，還有一點點光從縫裡透出來。']]);
J9DI.x_shopc=()=>say([['小紅帽','葫蘆、平安符、桃子……什麼都有的雜貨攤。買東西要找旁邊的擺攤猴，牠找錢都找香蕉。']]); J9DI.x_fall=()=>say([['小紅帽',cleared(1)?'水簾後面就是水簾洞，猴子們的新家。':'好大的瀑布！後面好像有個洞。']]);
J9DI.x_table=()=>say([['小紅帽','石桌、石凳、石碗，全都是石頭做的。桃子是真的，咬過一口了。']]);
{const i0=interact;interact=function(o){if(o.kind==='xpeach'){q()['xpe'+o.i]=1;store();SFX.ok();const n=[0,1,2].filter(i=>q()['xpe'+i]).length;return say([['系統',`撿到仙桃（${n}／3）${n===3?'，拿去還給偷吃猴吧！':''}`]]);}return i0(o);};}
/* ---------- 屋裡：石室 ---------- */
j9Room=()=>!!room;j9RType=()=>room&&room.rm?room.rm:room&&room.inn?'xinn':room&&room.who==='xputi'?'xdao':'xcave';
Object.assign(J9LAY,{xcave:{xstove:[3,1],xshelf:[5,1],bonsai:[1,3],xtable:[4,3]},xinn:{xstove:[3,1],xscroll:[2,1],bonsai:[1,3],xtable:[4,3]},xdao:{xscroll:[3,1],xincense:[5,1],bonsai:[1,3],xtable:[4,3]}});
Object.assign(J9DECO,{xstove:[0,0,'石灶','灶上掛著一個小鐘擺，用來算煮桃子湯的時間。'],xshelf:[0,0,'石架','一排石碗、石盆，全是水簾洞裡現成的。原著說「石座石床真可愛，石盆石碗更堪誇」。'],xtable:[0,0,'石桌','桌上的桃子滾到邊邊，再推一下就要自由落體了。'],xscroll:[0,0,'山水掛軸','畫的是花果山。角落有一個小小的猴掌印。'],xincense:[0,0,'香爐','一炷香燒完的時間差不多固定，以前的人拿它來計時。']});
Object.assign(FURN,{xstove:{wall:'A',clear:1},xshelf:{wall:'any',clear:1},xtable:{wall:null,around:1},xscroll:{wall:'A',clear:0},xincense:{wall:'A',clear:0}});
Object.assign(J9DRAW,{
 xstove(cx,cy,h,v){iso(cx,cy,.7,h*.7,'#c2bec9','#a29eaa','#85808f');P('#2a1c18',[[cx+h*.12,cy+v*.5],[cx+h*.52,cy+v*.14],[cx+h*.52,cy-h*.2],[cx+h*.12,cy]]);const f=Math.sin(performance.now()/120)*h*.03;O('#ff8a2a',cx+h*.32,cy+h*.06,h*.13,h*.15+f);O('#3f3a48',cx,cy-h*.72,h*.36,v*.36);O('#ffd9b0',cx,cy-h*.76,h*.28,v*.26);},
 xshelf(cx,cy,h,v){iso(cx,cy,.62,h*1.2,'#c2bec9','#a29eaa','#85808f');[.3,.75].forEach(k=>{for(let i=0;i<3;i++)O(['#e8e4ee','#d8c9a8','#ff9aa8'][i],cx-h*.45+i*h*.2,cy+v*(.12+i*.16)-h*k,h*.09,h*.07);});O('#e8e4ee',cx-h*.05,cy-h*1.28,h*.16,h*.08);},
 xtable(cx,cy,h,v){iso(cx,cy,.3,h*.34,'#a29eaa','#8f8a98','#77727e');O('#8a8594',cx,cy-h*.34+h*.07,h*.74,v*.62);O('#bdb9c6',cx,cy-h*.4,h*.74,v*.62);O('#ff9aa8',cx-h*.15,cy-h*.5,h*.12);O('#ffb3b8',cx+h*.1,cy-h*.46,h*.12);O('#5fae5a',cx-h*.1,cy-h*.62,h*.07,h*.04);},
 xscroll(cx,cy,h,v){J9DRAW.kakejiku(cx,cy,h,v);},
 xincense(cx,cy,h,v){iso(cx,cy,.4,h*.4,'#8a4a2a','#7a3f24','#66331c');O('#b98a3a',cx,cy-h*.55,h*.2,h*.14);R('#b98a3a',cx-h*.14,cy-h*.45,h*.05,h*.12);R('#b98a3a',cx+h*.09,cy-h*.45,h*.05,h*.12);const t=performance.now()/900;for(let i=0;i<4;i++){const k=(t+i*.25)%1;ctx.globalAlpha=.4*(1-k);O('#fff',cx+Math.sin(k*6+i)*h*.08,cy-h*(.7+k*.8),h*.07);}ctx.globalAlpha=1;}});
{const r0=j9RoomTile;j9RoomTile=function(x,y,cx,cy,dia){const h=W_h,v=h*.56,hh=h*1.5,dao=room&&(room.who==='xputi'||room.inn||room.rm==='xdao');
 dia((dao?['#c99a66','#c2925e','#cfa26e']:['#b9b4bf','#b1acb8','#c1bcc7'])[(x*7+y*3)%3]);ctx.globalAlpha=.4;line([[cx-h,cy],[cx,cy+v],[cx+h,cy]],dao?'#8a5a34':'#7d7888',1.5);ctx.globalAlpha=1;
 const wall=side=>{const p=(u,w)=>side?[cx+h*u,cy-v+v*u-w*hh]:[cx-h+h*u,cy-v*u-w*hh],box=(c,u0,u1,w0,w1)=>P(c,[p(u0,w0),p(u1,w0),p(u1,w1),p(u0,w1)]);
  if(dao){box('#f2e6cc',0,1,0,1);box('#a8342c',0,1,0,.2);box('#a8342c',0,1,.9,1);box('#a8342c',0,.07,0,1);if(side?x===4:y===5){const [a,b]=p(.5,.58);O('#7a3b2a',a,b,h*.3);O(bhour()>=19||bhour()<6?'#25305e':'#bfe6ff',a,b,h*.25);line([[a,b-h*.25],[a,b+h*.25]],'#7a3b2a',3);line([[a-h*.25,b],[a+h*.25,b]],'#7a3b2a',3);}}
  else{box(side?'#8f8a99':'#a09baa',0,1,0,1);for(let i=0;i<5;i++){const [a,b]=p(.12+((x*3+y*5+i*7)%10)/12,.1+((x*7+y*3+i*3)%9)/10);O(side?'#827d8d':'#b0abb9',a,b,h*.15,h*.09);}if(side?x===4:y===5){const [a,b]=p(.5,.6);O('#5f9e5a',a,b,h*.32,h*.26);O('#bfe6ff',a,b,h*.24,h*.2);}
   if(!side&&y===3){for(const u of [.3,.5,.7])line([p(u,1),p(u,.5+u*.3)],'#4f8a4a',3);}}};
 if(y===1)wall(1);if(x===1)wall(0);};}
/* ---------- 住戶 ---------- */
J9INN.xinn='歡迎光臨！本店招牌是仙桃大餐：仙桃飯、仙桃湯、清蒸仙桃，飯後附水果，是仙桃。';
{const t0=talkFolk;talkFolk=function(id){if(id==='xinn')return innStay();
 if(id==='xputi')return q().xputi?say([['菩提祖師','悟空那孩子要是在外面闖了禍，千萬別說是我教的。'],['小紅帽','他到處說。'],['菩提祖師','……唉。']]):quiz3('菩提祖師','想學筋斗雲？先過我三關。答對三題，送你一點盤纏。','xputi',()=>{save.gold+=80;save.items.glass+=1;return '💰+80　⏳×1';},['不錯，比悟空專心多了。','這戒尺今天就不敲你了。']);
 if(id==='xold')return say([['通背猿猴',cleared(5)?'猴子們晚上睡覺都不用怕了。老猴我活了三百多歲，沒看過這麼熱鬧的花果山。':'老猴我什麼都知道，就是記不住放在哪裡。'],['通背猿猴','我年輕時做過實驗：大石頭和小石頭一起丟下去，同時落地。'],['小紅帽','那是伽利略研究的吧？'],['通背猿猴','我比他早三百年，只是忘了寫下來。']]);
 return t0(id);};}
function quiz3(who,intro,key,prize,endL){const ask=n=>{if(n===3){q()[key]=1;const g=prize();store();SFX.win();hud();return say([...endL.map(t=>[who,t]),['系統','完成：'+g]]);}
 const it=pickQ();say([[who,`第 ${n+1}／3 題：\n${it.q}`]],shuffle([it.a,...it.x]).map(a=>[a,()=>{if(a===it.a){markQ(it);SFX.ok();ask(n+1);}else{SFX.no();wrongAdd(it);say([[who,`不對，是「${it.a}」。${it.e}　想好再來。`]]);}}]));};
 say([[who,intro]],[['來吧',()=>ask(0)],['等一下']]);}
/* ---------- 委託 ---------- */
function peach(){const n='偷吃猴',s=q().xpeach,c=[0,1,2].filter(i=>q()['xpe'+i]).length;
 if(s===2)return say([[n,'我戒桃子了！……今天只吃了五顆。']]);
 if(s===1&&c===3){q().xpeach=2;save.gold+=90;save.items.pie+=1;store();SFX.win();hud();return say([[n,'三顆都找回來了！太好了，大王不會發現了。'],['孫悟空','發現什麼？'],[n,'……發現我今天特別乖。'],['系統','委託完成：💰+90　🥧×1']]);}
 if(s===1)return say([[n,`還差 ${3-c} 顆。我記得一顆在仙石附近，一顆在道觀旁邊，一顆在溪的另一邊。`]]);
 q().xpeach=1;store();return say([[n,'糟了糟了！大王叫我看好三顆仙桃，我邊走邊吃，不小心……'],['小紅帽','你吃掉了？'],[n,'沒有！我不小心把它們「弄丟」了。真的。'],[n,'幫我找回來好不好？'],['系統','委託「弄丟的仙桃」：在島上找到 3 顆仙桃。']]);}
function horse(){const n='馬元帥';const play=()=>j9TapGame({title:'弼馬溫放天馬',hint:'12 秒內，點天馬放牠去跑！別點到桃子和睡著的猴子。',bg:'linear-gradient(#bfe6ff,#fff3d0)',good:['🐎','🦄','🐴'],hit:'💨',badRate:.35,bad:[['🍑',-1,'😋'],['🐵',-2,'😡']]},sc=>{if(sc>=6)q().xhorse=1;store();say([[n,sc>=9?'天馬跑得又快又壯！你比大王還會當弼馬溫！':sc>=5?'不錯不錯，馬都活動過了。':'你怎麼把猴子也放出去跑了……']].concat(day('xhorse_d',sc*5)));});
 say([[n,'大王以前在天上當過大官，叫「弼馬溫」！'],['小紅帽','那是管馬的吧？'],[n,'噓！別提。他後來發現那是最小的官，氣得掀桌子回家了。'],[n,'可是天馬跟著他跑下來了。天馬不跑一跑會悶壞，牠們的 v–t 圖已經變成一條躺平的線了。幫我放馬好嗎？']],[['放馬！',play],['改天']]);}
function judge(){if(q().xjudge)return say([['判官','猴子的名字都劃掉了，我的生死簿現在像漫畫一樣，全是黑條。']]);
 quiz3('判官','你家大王跑來地府，把生死簿上猴子的名字全部劃掉了！我氣得從地府一路追上來，連自己跑多快都忘了算。幫我答對三題。','xjudge',()=>{save.gold+=100;save.items.eraser+=2;return '💰+100　🧽×2';},['算出來了！原來我追了一百里，位移只有兩步，因為我一直在繞圈。','這兩塊橡皮擦給你。拜託別給那隻猴子。']);}
function dragon(){const n='東海龍王';if(!cleared(5))return say([[n,'唉，最近老是聽到有猴子在海邊喊「借個東西」。'],['小紅帽','他要借什麼？'],[n,'我怕他開口，所以都躲在水裡只露一顆頭。']]);
 if(q().xstaff)return say([[n,'他說「借」，借了就沒有還。你們人類是不是也這樣？'],['小紅帽','圖書館的書我都有還。']]);
 q().xstaff=1;save.gold+=200;store();SFX.win();hud();
 say([['孫悟空','老鄰居！俺老孫缺一件兵器，借一件來用用！'],[n,'這、這是三千六百斤的叉子……'],['孫悟空','太輕！'],[n,'七千二百斤的戟……'],['孫悟空','太輕太輕！'],[n,'那……那根壓在海底的鐵柱，一萬三千五百斤，你拿得動就拿走！'],['系統','悟空念了一聲「小」，鐵柱縮成繡花針，被他塞進耳朵裡。'],['如意金箍棒','如意金箍棒到手！重量：一萬三千五百斤。'],['小紅帽','塞進耳朵？那樣很不衛生。'],[n,'快走快走……這 200 金幣也給你們，拜託不要再來了。'],['系統','獲得 💰200　']]);}
function tudi(){const n='土地公';if(!q().xtudi){q().xtudi=1;save.items.pie+=1;store();return say([['孫悟空','土地公！出來！（咚咚咚，用腳踩地板）'],[n,'來了來了！等我把另一隻袖子穿好！'],['小紅帽','你的鞋子只有一隻……'],[n,'你們每次都敲這麼急！前面就是水臟洞，混世魔王住裡面。'],[n,'他會越衝越快。你們每答對一題，他就慢一點，慢到停下來就好打了。記住了嗎？'],['系統','土地公塞給你一個 🥧']]);}
 return say([[n,['我襪子還沒穿好！','我才剛睡著……','下次可以先按門鈴嗎？'][Math.floor(Math.random()*3)]],[n,'他的加速度是正的，你們要讓它變負的。']]);}
{const s0=j9Scene;j9Scene=function(...a){const S=s0(...a);if(!X7HAVE.includes('mg_'+a[0]))S.T.style.padding='0 80px';S.T.style.boxSizing='border-box';if(innerWidth<600)S.T.style.fontSize='15px';return S;};}
/* ---------- 廟會：糖葫蘆、捏麵人、皮影戲 ---------- */
function sugar(){const n='糖葫蘆伯';
 const play=()=>{let T=60,round=0,good=0,ph='cook',pt=0,stir=0,msg='';const res=[];
  const S=j9Scene('x_sugar','#5a2418','#c98a4a','糖葫蘆','糖漿 146 到 160 度時按「沾！」。千萬別攪拌！',(g,W,H,now,S)=>{const dt=S.dt||.016;pt+=dt;
   if(ph==='cook'){T+=(14+round*4)*dt*(T<120?2:1);if(T>=178){ph='show';pt=0;res.push('burn');msg='燒焦了！糖變成苦苦的黑色。';try{SFX.no();}catch(e){}}}
   else if(pt>1.9){round++;if(round>=3){S.close();return end();}ph='cook';T=60;stir=0;pt=0;}
   const cx=W*.42,cy=H*.6,u=Math.min(W,H)*.2,col=T<120?'#fff3d0':T<146?'#ffe39a':T<=160?'#ffc04a':T<172?'#c9742a':'#4a2412';
   g.fillStyle='#ff7a2a';for(let i=0;i<7;i++){const f=Math.sin(now/90+i*2)*8;g.beginPath();g.moveTo(cx-u+i*u*.33-10,cy+u*.95);g.quadraticCurveTo(cx-u+i*u*.33,cy+u*.4-f,cx-u+i*u*.33+12,cy+u*.95);g.fill();}
   g.fillStyle='#3a3640';g.beginPath();g.ellipse(cx,cy+u*.1,u*1.15,u*.62,0,0,Math.PI);g.fill();g.fillStyle='#57525f';g.beginPath();g.ellipse(cx,cy,u*1.2,u*.36,0,0,7);g.fill();g.fillStyle=col;g.beginPath();g.ellipse(cx,cy,u*1.05,u*.29,0,0,7);g.fill();
   if(T>100)for(let i=0;i<14;i++){const k=(now/500+i*.37)%1,a=hs(i,3)*6.28,q=hs(i,4)*.85;g.strokeStyle='#fffb';g.lineWidth=2;g.beginPath();g.arc(cx+Math.cos(a)*u*q,cy+Math.sin(a)*u*.24*q,3+k*8,0,7);g.stroke();}
   const tx=W*.82,ty=H*.24,th=H*.5,yy=t=>ty+th*(1-(t-40)/145);g.fillStyle='#fff8';g.beginPath();g.roundRect(tx-15,ty-12,30,th+24,15);g.fill();g.fillStyle='#5fd36a';g.fillRect(tx-15,yy(160),30,yy(146)-yy(160));g.fillStyle='#e23b45';g.fillRect(tx-6,yy(T),12,ty+th-yy(T));g.fillStyle='#fff';g.font='900 20px sans-serif';g.textAlign='center';g.fillText(Math.round(T)+'°C',tx,ty-22);g.font='700 13px sans-serif';g.fillText('146',tx+32,yy(146)+5);g.fillText('160',tx+32,yy(160)+5);
   const skew=(x,y,s,st)=>{g.save();g.translate(x,y);g.scale(s,s);g.strokeStyle='#d9b06a';g.lineWidth=6;g.beginPath();g.moveTo(0,-84);g.lineTo(0,92);g.stroke();for(let i=0;i<4;i++){g.fillStyle=st==='burn'?'#4a2412':'#d8322c';g.beginPath();g.arc(0,-60+i*32,17,0,7);g.fill();if(st==='good'){g.fillStyle='#ffffffcc';g.beginPath();g.ellipse(-6,-66+i*32,5,8,.5,0,7);g.fill();g.strokeStyle='#ffe9a8';g.lineWidth=3;g.beginPath();g.arc(0,-60+i*32,19,0,7);g.stroke();}else if(st==='soft'){g.fillStyle='#ffe9a888';g.beginPath();g.arc(0,-60+i*32,20,0,7);g.fill();}}g.restore();};
   if(ph==='cook')skew(cx,cy-u*1.55+Math.sin(now/400)*4,u/90,'raw');else{skew(cx,cy-u*1.2,u/80,res[res.length-1]);}
   res.forEach((q,i)=>skew(W*.1,H*.2+i*H*.24,.42,q));
   g.fillStyle='#fff';g.font='900 '+Math.round(Math.min(22,W*.052))+'px sans-serif';g.fillText(ph==='cook'?`第 ${round+1}／3 串　`+(T<120?'水還在蒸發，再等等……':T<146?'泡泡變小了，快好了！':T<=160?'就是現在！':'要焦了要焦了！'):msg,W/2,H*.88);});
  const bar=document.createElement('div');bar.style.cssText='position:absolute;left:0;right:0;bottom:14px;display:flex;gap:12px;justify-content:center';bar.innerHTML='<button style="font-size:20px;padding:12px 30px">沾！</button><button style="font-size:20px;padding:12px 22px;background:#8a7a5a">攪拌</button>';S.root.appendChild(bar);
  const judge=st=>{ph='show';pt=0;res.push(st);if(st==='good'){good++;msg='喀嚓！又脆又亮，成功！';try{SFX.ok();}catch(e){}}else try{SFX.no();}catch(e){}};
  bar.children[0].onclick=()=>{if(ph!=='cook')return;if(T<146){msg='溫度不夠，糖還是軟的，會黏牙。';judge('soft');}else if(T<=160)judge('good');else{msg='太焦了，苦苦的。';judge('burn');}};
  bar.children[1].onclick=()=>{if(ph!=='cook')return;msg='一攪拌，糖就變回白白的砂糖了！';judge('soft');};
  const end=()=>{if(good>=2){const f=!q().xsugar;q().xsugar=1;if(f)save.items.pie+=2;store();hud();}say([[n,good===3?'三串都脆！你可以出師了！':good===2?'不錯不錯，剩下那串我自己吃。':'黏牙的糖葫蘆……拿去黏混世魔王的嘴巴好了。'],...(good>=2?[['小紅帽','為什麼不能攪拌？'],[n,'一攪，糖就會結晶，變成一鍋白砂。糖要熬到水幾乎跑光，冷了才會脆。']]:[])].concat(day('xsugar_d',good*20)));};};
 say([[n,'糖葫蘆——又酸又甜的糖葫蘆——'],[n,'紅紅的山楂串在竹籤上，沾一層熱熱的冰糖，冷了就變成脆脆的糖殼。'],['孫悟空','（已經拿了三串）'],[n,'那隻猴子不用付錢嗎？'],['小紅帽','我幫你做三串補回來！']],[['熬糖囉',play],['等一下']]);}
function dough(){const n='麵人師傅';
 const JOB=[{t:'路徑長 4 格，位移向東 2 格',p:4,dx:2,dy:0},{t:'路徑長 6 格，位移是 0',p:6,dx:0,dy:0},{t:'路徑長 7 格，位移大小是 5 格',p:7,d2:25},{t:'路徑長 5 格，位移向北 1 格',p:5,dx:0,dy:-1}];
 const play=()=>{let r=0,ok=0,L=[[0,0]],done=false;
  const S=j9Scene('x_dough','#f4dcb4','#c98f5a','捏麵人','',(g,W,H,now,S)=>{const c=Math.min(W*.92,H*.56)/9,cx=W/2,cy=H*.12+c*4.5+H*.03,X_=x=>cx+x*c,Y_=y=>cy+y*c;
   g.fillStyle='#fff6e0';g.beginPath();g.roundRect(cx-c*4.6,cy-c*4.6,c*9.2,c*9.2,14);g.fill();g.strokeStyle='#e2cfa6';g.lineWidth=2;for(let i=-4;i<=4;i++){g.beginPath();g.moveTo(X_(i),Y_(-4));g.lineTo(X_(i),Y_(4));g.moveTo(X_(-4),Y_(i));g.lineTo(X_(4),Y_(i));g.stroke();}
   g.fillStyle='#8a5a34';g.font='900 '+Math.round(c*.5)+'px sans-serif';g.textAlign='center';g.fillText('北',cx+c*.35,Y_(-4)+c*.1);g.fillText('東',X_(4),cy-c*.18);
   g.strokeStyle='#e2553d';g.lineWidth=c*.2;g.lineCap=g.lineJoin='round';g.beginPath();L.forEach(([x,y],i)=>{const o=(i%5-2)*c*.035;g[i?'lineTo':'moveTo'](X_(x)+o,Y_(y)+o);});g.stroke();
   const [ex,ey]=L[L.length-1];if(ex||ey){const a=Math.atan2(ey,ex),q=Math.hypot(ex,ey)*c;g.save();g.translate(cx,cy);g.rotate(a);g.strokeStyle=g.fillStyle='#2f6fd0';g.lineWidth=c*.12;g.beginPath();g.moveTo(0,0);g.lineTo(q-c*.35,0);g.stroke();g.beginPath();g.moveTo(q-c*.05,0);g.lineTo(q-c*.42,-c*.2);g.lineTo(q-c*.42,c*.2);g.fill();g.restore();}
   g.fillStyle='#4f9a4f';g.beginPath();g.arc(cx,cy,c*.18,0,7);g.fill();const k=picOK('wukong');if(k){const h=c*1.5,w=h*(k.naturalWidth||k.width)/(k.naturalHeight||k.height);g.drawImage(k,X_(ex)-w/2,Y_(ey)-h*.8+Math.sin(now/250)*2,w,h);}
   g.fillStyle='#4a2f1a';g.font='900 '+Math.round(Math.min(19,W*.046))+'px sans-serif';g.fillText('紅線：走過的路　藍箭頭：位移　已走 '+(L.length-1)+' 格',cx,cy+c*5.1);});
  S.T.style.color='#5a2f12';S.T.style.textShadow='0 0 6px #fff';
  const box=document.createElement('div');box.style.cssText='position:absolute;left:0;right:0;bottom:12px;display:flex;flex-wrap:wrap;gap:8px;justify-content:center;padding:0 10px';S.root.appendChild(box);
  const bt=(t,f,c)=>{const b=document.createElement('button');b.textContent=t;b.style.cssText='min-height:48px;min-width:64px;font-size:18px'+(c?';background:'+c:'');b.onclick=f;box.appendChild(b);};
  const mv=(a,b)=>()=>{if(done)return;const [x,y]=L[L.length-1];if(Math.abs(x+a)>4||Math.abs(y+b)>4||L.length>12)return SFX.no();L.push([x+a,y+b]);SFX.step();};
  const ui=()=>{S.T.textContent=`第 ${r+1}／4 題：讓小猴走出「${JOB[r].t}」`;box.innerHTML='';bt('往西',mv(-1,0));bt('往北',mv(0,-1));bt('往南',mv(0,1));bt('往東',mv(1,0));bt('退一步',()=>{if(!done&&L.length>1){L.pop();SFX.step();}},'#8a7a5a');bt('捏好了！',chk,'#e2553d');};
  const chk=()=>{if(done)return;done=true;const J=JOB[r],[x,y]=L[L.length-1],p=L.length-1,good=p===J.p&&(J.d2?x*x+y*y===J.d2:x===J.dx&&y===J.dy);if(good){ok++;SFX.ok();}else SFX.no();const d=Math.round(Math.hypot(x,y)*10)/10;S.T.textContent=(good?'答對了！':'不對喔。')+`路徑長是 ${p} 格，位移大小是 ${d} 格。`+(good?'':J.d2?'試試東西 3 格、南北 4 格。':'路徑長看全部走了幾格，位移只看起點和終點。');box.innerHTML='';bt(r<3?'下一題':'收工',()=>{if(++r>3){S.close();return end();}L=[[0,0]];done=false;ui();});};
  const end=()=>{if(ok>=3){const f=!q().xdough;q().xdough=1;if(f)save.items.eraser+=2;store();hud();}say([[n,ok===4?'四條路線全對！你比麵團還靈活！':ok>=3?'不錯不錯，走得有模有樣。':'小猴走到頭都暈了……再來一次吧。'],['小紅帽','走很多路，位移不一定大。'],[n,'對啊，我捏了一輩子麵人，位移就是從家裡到這個攤子。']].concat(day('xdough_d',ok*15)));};
  ui();};
 say([[n,'捏麵人喔！糯米粉加麵粉，揉一揉、搓一搓，要什麼有什麼。'],['孫悟空','捏一個俺老孫！'],[n,'捏了五十個，全被你的猴子吃光了。'],[n,'剩下這一個會自己走路！你告訴牠往哪邊走，走對了我送你橡皮擦。']],[['我來指揮',play],['改天']]);}
function shadow(){const n='皮影戲團長';
 const PLAY=[{t:'第一齣：上山摘桃',s:[[3,1],[2,0],[3,2]],w:'先慢慢走，停下來，再快快走。'},{t:'第二齣：忘了帶籃子',s:[[3,2],[2,0],[3,-1]],w:'線往下，就是往回走。'},{t:'第三齣：看見師父',s:[[2,1],[2,2],[1,0],[3,-2]],w:'越陡，走得越快。'}];
 const at=(P,t)=>{let x=0;for(const [d,v] of P.s){if(t<=d)return x+v*t;x+=v*d;t-=d;}return x;};
 const play=()=>{let r=0,ok=0,t=-2.5,x=0,v=0,tr=[],err=0,cnt=0,res='',rt=0;
  const S=j9Scene('x_shadow','#2a0f12','#5a1f1a','皮影戲','',(g,W,H,now,S)=>{const dt=(S.dt||.016)*.8,P=PLAY[r];
   if(!res){t+=dt;if(t>0){x=Math.max(0,Math.min(10,x+v*dt));tr.push([t,x]);err+=Math.abs(x-at(P,t));cnt++;}
    if(t>=8){const e=err/cnt,good=e<1.1;if(good){ok++;SFX.ok();}else SFX.no();res=(e<.5?'太像了！全場鼓掌！':good?'演得不錯！':'走的和圖上不一樣喔。')+P.w;rt=3.2;}}
   else{rt-=S.dt||.016;if(rt<=0){if(++r>2){S.close();return end();}t=-2.5;x=0;v=0;tr=[];err=cnt=0;res='';hi();}}
   const gx=W*.13,gy=H*.12,gw=W*.8,gh=H*.33,PX=a=>gx+a/8*gw,PY=a=>gy+gh-a/10*gh;g.fillStyle='#fff8e6';g.beginPath();g.roundRect(W*.03,gy-10,W*.94,gh+44,12);g.fill();
   g.strokeStyle='#e0cfa8';g.lineWidth=1.5;g.fillStyle='#6a4a30';g.font='700 13px sans-serif';g.textAlign='center';for(let i=0;i<=8;i++){g.beginPath();g.moveTo(PX(i),gy);g.lineTo(PX(i),gy+gh);g.stroke();g.fillText(i,PX(i),gy+gh+16);}g.textAlign='right';for(let i=0;i<=10;i+=2){g.beginPath();g.moveTo(gx,PY(i));g.lineTo(gx+gw,PY(i));g.stroke();g.fillText(i,gx-6,PY(i)+5);}g.textAlign='center';g.fillText('時間（秒）',gx+gw/2,gy+gh+31);g.textAlign='left';g.fillText('位置（公尺）',gx+4,gy+12);
   g.lineJoin='round';g.strokeStyle='#e8a08a';g.lineWidth=11;g.beginPath();g.moveTo(PX(0),PY(0));let a=0,b=0;for(const [d,w] of P.s){a+=d;b+=w*d;g.lineTo(PX(a),PY(b));}g.stroke();
   if(tr.length){g.strokeStyle='#2f5fd0';g.lineWidth=4;g.beginPath();tr.forEach(([p,o],i)=>g[i?'lineTo':'moveTo'](PX(p),PY(o)));g.stroke();g.fillStyle='#2f5fd0';g.beginPath();g.arc(PX(t),PY(x),7,0,7);g.fill();}
   const sy=H*.53,sh=H*.22;g.fillStyle='#8a2f28';g.fillRect(W*.03,sy-8,W*.94,sh+16);g.fillStyle='#ffd34a';g.fillRect(W*.045,sy-3,W*.91,sh+6);const gr=g.createRadialGradient(W/2,sy+sh/2,10,W/2,sy+sh/2,W*.55);gr.addColorStop(0,'#fff6d6');gr.addColorStop(.6,'#ffdf98');gr.addColorStop(1,'#d09a4a');g.fillStyle=gr;g.fillRect(W*.055,sy,W*.89,sh);
   g.fillStyle='#5a2a1a';g.font='700 12px sans-serif';g.textAlign='center';const SX=a=>W*.12+a/10*W*.76;for(let i=0;i<=10;i+=2){g.fillRect(SX(i)-1,sy+sh-10,2,10);g.fillText(i,SX(i),sy+sh-13);}
   const im=picOK('wukong');if(im){const h=sh*.68,w=h*(im.naturalWidth||im.width)/(im.naturalHeight||im.height);if(!S.sil){const c=document.createElement('canvas');c.width=w*2;c.height=h*2;const k=c.getContext('2d');k.drawImage(im,0,0,w*2,h*2);k.globalCompositeOperation='source-atop';k.fillStyle='rgba(58,24,16,.85)';k.fillRect(0,0,w*2,h*2);S.sil=c;}g.save();g.translate(SX(x),sy+sh*.44);g.rotate(v?Math.sin(now/110)*.1:0);if(v<0)g.scale(-1,1);g.drawImage(S.sil,-w/2,-h/2,w,h);g.restore();}
   g.fillStyle='#fff';g.font='900 '+Math.round(Math.min(20,W*.048))+'px sans-serif';g.fillText(res||(t<0?`準備……${Math.ceil(-t)}`:v===0?'停住':`每秒${v>0?'往前':'往後'} ${Math.abs(v)} 公尺`),W/2,H*.815);});
  const hi=()=>{S.T.textContent=PLAY[r].t+'（照紅線走）';};hi();
  const box=document.createElement('div');box.style.cssText='position:absolute;left:0;right:0;bottom:14px;display:flex;gap:6px;justify-content:center;padding:0 6px';S.root.appendChild(box);[['快退',-2],['後退',-1],['停',0],['前進',1],['快走',2]].forEach(([t_,w])=>{const b=document.createElement('button');b.textContent=t_;b.style.cssText='flex:1;max-width:110px;min-height:54px;padding:4px;font-size:17px;touch-action:manipulation'+(w?'':';background:#8a7a5a');b.onpointerdown=e=>{e.preventDefault();v=w;};box.appendChild(b);});
  const end=()=>{if(ok>=2){const f=!q().xshadow;q().xshadow=1;if(f)save.items.glass+=2;store();hud();}say([[n,ok===3?'滿堂彩！影偶都聽你的！':ok===2?'演得好！下一場請你來當主演！':'影子戲要多練，先看圖，再動手。'],['孫悟空','什麼時候演俺老孫？'],[n,'下一齣就是「孫悟空大戰鐵扇公主」，很紅的。'],['孫悟空','鐵扇公主？誰啊？'],['小紅帽','……你以後就知道了。']].concat(day('xshadow_d',ok*25)));};};
 say([[n,'各位鄉親！皮影戲開演囉！一張牛皮，要描、要刻、要上色，好幾天才做得出一個影偶。'],[n,'後面點一盞燈，影子就在布幕上活起來了。'],[n,'可是主演今天請假，只留下一張「位置和時間」的圖。你照著紅線，操縱影偶走路就對了！']],[['開演！',play],['等下一場']]);}
J9DI.x_sugar=()=>sugar();J9DI.x_dough=()=>dough();J9DI.x_shadow=()=>shadow();J9DI.x_lamp=()=>say([['小紅帽','紅燈籠一亮，廣場就好熱鬧。風一吹就搖來搖去，好像單擺。']]);
/* ---------- 小遊戲：放手接桃子（自由落體＋等速） ---------- */
function micro(){const n='放桃子的小猴';
 const RD=[{h:5,t:1,v:2},{h:20,t:2,v:3},{h:45,t:3,v:2}];
 const play=()=>{let r=0,ok=0,c=-13,ph='go',ft=0,rt=0,msg='';
  const S=j9Scene('x_drop','#8fd0f2','#dff3e2','放手接桃子','',(g,W,H,now,S)=>{const dt=S.dt||.016,Q=RD[r],mx=W/17,X0=W*.8,top=H*.2,wy=H*.78,X_=a=>X0+a*mx;
   if(ph!=='end')c+=Q.v*dt;if(ph==='drop'){ft+=dt;if(ft>=Q.t){ph='end';rt=3;const d=c;if(Math.abs(d)<=.85){ok++;msg='接到了！';SFX.ok();}else{msg=d<0?'太早放手，竹筏還沒到。':'太晚放手，竹筏已經過去了。';SFX.no();}msg+=`落下 ${Q.t} 秒，竹筏走 ${Q.v*Q.t} 公尺。`;}}
   if(ph==='go'&&c>2){ph='end';rt=3;msg='竹筏過去了！要記得放手。';SFX.no();}
   if(ph==='end'){rt-=dt;if(rt<=0){if(++r>=RD.length){S.close();return end();}c=-13;ph='go';ft=0;hi();}}
   g.fillStyle='#7f9a76';g.beginPath();g.moveTo(X0+mx*1.1,top-10);g.lineTo(W,top-20);g.lineTo(W,H);g.lineTo(X0+mx*1.5,H);g.fill();g.fillStyle='#e9f8ff';g.fillRect(X0+mx*1.6,top,W-X0-mx*1.6,wy-top);
   g.fillStyle='#4aa3dc';g.fillRect(0,wy,W,H-wy);g.fillStyle='#fff';g.font='900 14px sans-serif';g.textAlign='center';for(let i=0;i<=12;i+=1){g.fillRect(X_(-i)-1,wy+30,2,i%2?6:12);if(i%2===0)g.fillText(i,X_(-i),wy+58);}g.fillText('離落點的距離（公尺）',W*.42,wy+80);
   g.strokeStyle='#fff';g.setLineDash([6,8]);g.lineWidth=2;g.beginPath();g.moveTo(X0,top+20);g.lineTo(X0,wy);g.stroke();g.setLineDash([]);
   const k=picOK('x_mk1'),mh=H*.1;if(k){const w=mh*(k.naturalWidth||k.width)/(k.naturalHeight||k.height);g.drawImage(k,X0+mx*.7,top-mh*.8,w,mh);}g.fillStyle='#7a5a3a';g.fillRect(X0-6,top-2,mx*2,8);
   const cw=mx*1.9,b=Math.sin(now/300)*3;g.fillStyle='#c98f4a';g.fillRect(X_(c)-cw/2,wy-8+b,cw,14);g.fillStyle='#8a5a2a';for(let i=0;i<4;i++)g.fillRect(X_(c)-cw/2+i*cw/3.2,wy-8+b,3,14);g.fillStyle='#e2553d';g.fillRect(X_(c)-cw*.3,wy-26+b,cw*.6,18);
   const fy=ph==='go'?0:Math.min(1,ft/Q.t)**2,hit=ph==='end'&&msg.startsWith('接到');g.fillStyle='#ff9aa8';g.beginPath();g.arc(hit?X_(c):X0,hit?wy-28+b:top+18+(wy-top-24)*fy,13,0,7);g.fill();
   g.fillStyle='#1f4a6a';g.font='900 '+Math.round(Math.min(19,W*.046))+'px sans-serif';g.textAlign='left';if(ph==='end'){g.textAlign='center';g.fillText(msg,W/2,H*.5);}else{g.fillText(`高 ${Q.h} 公尺，落下要 ${Q.t} 秒`,W*.05,H*.3);g.fillText(`竹筏每秒前進 ${Q.v} 公尺`,W*.05,H*.3+30);if(ph==='drop')g.fillText('落下 '+ft.toFixed(1)+' 秒',W*.05,H*.3+60);}});
  const hi=()=>{S.T.textContent=`第 ${r+1}／3 次：竹筏離落點幾公尺時要放手？`;};hi();S.T.style.color='#1f4a6a';S.T.style.textShadow='0 0 5px #fff';
  const b=document.createElement('button');b.textContent='放手！';b.style.cssText='position:absolute;left:50%;transform:translateX(-50%);bottom:14px;font-size:21px;padding:12px 40px;touch-action:manipulation';b.onpointerdown=e=>{e.preventDefault();if(ph==='go'){ph='drop';ft=0;}};S.root.appendChild(b);
  const end=()=>{if(ok>=2){q().xmicro=1;store();}say([[n,ok===3?'三顆全接到！晚餐有桃子了！':ok===2?'接到兩顆，剩下那顆餵魚。':'魚今天吃得好飽……'],['小紅帽','先算落下要幾秒，再乘上竹筏的速度，就知道要提早多遠放手。']].concat(day('xmicro_d',ok*20)));};};
 say([[n,'我在懸崖上放桃子，弟弟在下面划竹筏接。'],[n,'等竹筏到了正下方才放手，每次都掉進水裡！'],['小紅帽','因為桃子落下也需要時間，要提早放手。'],[n,'提早多少？你幫我算！（重力加速度用 10 來算）']],[['來放桃子',play],['等一下']]);}
/* ---------- 名場面：筋斗雲與五根柱子 ---------- */
function cloudRide(){const n='流元帥';if(!cleared(2))return say([[n,'大王去學法術了，聽說要學一種踩著雲飛的，一翻就是十萬八千里。'],['系統','（先通過 1-3 再回來。）']]);
 const fly=()=>{let y=.5,vy=0,hold=false,t=0,hp=3,inv=0,ph='fly',pt=0,items=[],nx=.6,got=0;const T=22,im=()=>picOK('wukong');['x_sky5','x_palm'].forEach(k=>{if(X7HAVE.includes(k)&&!PICS[k])setPic(k,X7PIC(k));});
  const S=j9Scene('x_sky','#3a7fd0','#ffe0b8','筋斗雲','按住往上飛，放開往下。接桃子、躲雷雲！',(g,W,H,now,S)=>{const dt=S.dt||.016;t+=dt;
   const cl=(x,y,s,c)=>{g.fillStyle=c;for(const [a,b,r] of [[-.9,.1,.5],[-.35,-.15,.62],[.3,-.1,.58],[.9,.12,.46]]){g.beginPath();g.arc(x+a*s,y+b*s,r*s,0,7);g.fill();}};
   for(let i=0;i<9;i++){const s=26+hs(i,9)*46;cl(((hs(i,1)*W*1.4-t*(30+s*1.4))%(W*1.4)+W*1.4)%(W*1.4)-W*.2,H*(.12+hs(i,2)*.8),s,'rgba(255,255,255,.5)');}
   const px=W*.26;
   if(ph==='fly'){vy+=(hold?-1.9:1.5)*dt;vy=Math.max(-.75,Math.min(.75,vy));y+=vy*dt;if(y<.1){y=.1;vy=0;}if(y>.9){y=.9;vy=0;}inv-=dt;nx-=dt;
    if(nx<=0&&t<T-3){nx=.55+Math.random()*.45;items.push({x:1.1,y:.12+Math.random()*.76,b:Math.random()<.5});}
    for(const o of items){o.x-=dt*(.34+t*.008);if(!o.d&&Math.hypot((o.x*W-px),(o.y-y)*H)<44){if(o.b){if(inv<=0){hp--;inv=1.2;try{SFX.no();}catch(e){}if(hp<=0){ph='fall';pt=0;}}}else{o.d=1;got++;try{SFX.ok();}catch(e){}}}
     if(o.d)continue;if(o.b){cl(o.x*W,o.y*H,24,'#5b5470');g.fillStyle='#ffe24a';g.beginPath();g.moveTo(o.x*W+2,o.y*H+8);g.lineTo(o.x*W-9,o.y*H+30);g.lineTo(o.x*W,o.y*H+27);g.lineTo(o.x*W-5,o.y*H+46);g.lineTo(o.x*W+13,o.y*H+20);g.lineTo(o.x*W+3,o.y*H+22);g.fill();}else{g.fillStyle='#ff9aa8';g.beginPath();g.arc(o.x*W,o.y*H,15,0,7);g.fill();g.fillStyle='#5fae5a';g.beginPath();g.ellipse(o.x*W+7,o.y*H-15,9,4,-.5,0,7);g.fill();}}
    items=items.filter(o=>o.x>-.1);S.T.textContent=`桃子 ${got}　體力 ${'♥'.repeat(hp)}　還有 ${Math.max(0,Math.ceil(T-t))} 萬里`;if(t>=T){ph='pil';pt=0;}}
   const pil=(k)=>{const cx=W*.68,b=H*(1.02),w=W*.052;g.save();[.62,.8,.9,.82,.55].forEach((hh,i)=>{const x=cx+(i-2)*w*1.75*1,yy=b-H*hh*.72;const gr=g.createLinearGradient(x-w,0,x+w,0);gr.addColorStop(0,'#f2b48e');gr.addColorStop(.5,'#ffd9bd');gr.addColorStop(1,'#d8926c');g.fillStyle=gr;g.beginPath();g.moveTo(x-w*.75,b+H*.3);g.lineTo(x-w*.75,yy);g.quadraticCurveTo(x-w*.75,yy-w,x,yy-w);g.quadraticCurveTo(x+w*.75,yy-w,x+w*.75,yy);g.lineTo(x+w*.75,b+H*.3);g.fill();});g.restore();};
   /* 正式圖：x_sky5 天邊的柱子、x_palm 手掌。看得到的寬度是 vw（佔圖寬），中心在 (cx,cy)；直式手機上下不夠的地方，上面補天空、下面接雲海 */
   const A5=picOK('x_sky5'),AP=picOK('x_palm'),big=A5&&AP,soft=I=>I._s||(I._s=(()=>{const c=document.createElement('canvas');c.width=I.naturalWidth;c.height=I.naturalHeight;const q=c.getContext('2d'),G=q.createLinearGradient(0,0,0,c.height);q.drawImage(I,0,0);G.addColorStop(0,'rgba(0,0,0,0)');G.addColorStop(.14,'#000');G.addColorStop(.76,'#000');G.addColorStop(1,'rgba(0,0,0,0)');q.globalCompositeOperation='destination-in';q.fillStyle=G;q.fillRect(0,0,c.width,c.height);return c;})()),shot=(I,vw,cx,cy)=>{const k=W/(I.naturalWidth*vw),w=I.naturalWidth*k,h=I.naturalHeight*k;let x=W/2-cx*w,yy=H*(.46-.08*Math.max(0,1-W/H))-cy*h;x=Math.min(0,Math.max(W-w,x));if(h>=H)yy=Math.min(0,Math.max(H-h,yy));
     if(yy<=0&&yy+h>=H){g.drawImage(I,x,yy,w,h);return {x,y:yy,w,h};}
     const gr=g.createLinearGradient(0,0,0,Math.max(1,yy+h*.4));gr.addColorStop(0,'#6f5cb0');gr.addColorStop(1,'#d58fc6');g.fillStyle=gr;g.fillRect(0,0,W,H);
     {const top=yy+h*.72,dh=H-top;if(dh>0){const nw=A5.naturalWidth,nh=A5.naturalHeight,sh=nh*.5,sw=Math.min(nw,sh*W/dh);g.drawImage(A5,(nw-sw)/2,nh*.5,sw,sh,0,top,W,dh);}}
     g.drawImage(soft(I),x,yy,w,h);return {x,y:yy,w,h};},
    name=(R,cx,y0,y1,all,c)=>{if(!S.wrote)return;const n=8,st=(y1-y0)*R.h/n,f=Math.min(st*.98,R.w*.05);g.font=`900 ${f}px "Noto Serif TC","Songti TC",serif`;g.textAlign='center';g.textBaseline='middle';g.lineWidth=f*.2;g.strokeStyle='rgba(255,244,214,.85)';g.fillStyle=c;[...'齊天大聖到此一遊'].forEach((t,i)=>{if(all||pt>i*.16){const X=R.x+cx*R.w,Y=R.y+y0*R.h+(i+.5)*st;g.strokeText(t,X,Y);g.fillText(t,X,Y);}});g.textBaseline='alphabetic';};
   if(big&&ph!=='fly'&&ph!=='fall'){pt+=dt;const pv=Math.min(1,W/H/1.5),v5=.56+.44*pv,e=v=>v<0?0:v>1?1:v*v*(3-2*v);
    if(ph==='pil'){g.globalAlpha=e(pt/1.2);shot(A5,v5*(1.12-.12*e(pt/2.4)),.558,.3);g.globalAlpha=1;}
    if(ph==='write'){const R=shot(A5,v5+(.42*v5-v5)*e(pt/1.2),.553,.24);name(R,.551,.06,.34,0,'#5a2f1a');}
    if(ph==='zoom'){const z=e((pt-.5)/3),v=.3+(.8+.2*pv-.3)*z,R=shot(AP,v,.545+(.49-.545)*z,.22+.26*z);name(R,.545,.07,.36,1,'#5a2f1a');
     const k=im();if(k&&z>.5){g.globalAlpha=e((z-.5)*3);const h=R.h*.12,w=h*k.naturalWidth/k.naturalHeight;g.drawImage(k,R.x+R.w*.505-w/2,R.y+R.h*.475-h,w,h);g.globalAlpha=1;}
     if(pt<.9){g.fillStyle=`rgba(255,248,220,${pt<.25?1:1-e((pt-.25)/.65)})`;g.fillRect(0,0,W,H);}}
    if(ph==='pil'&&pt>2.4&&!S.ask){S.ask=1;S.T.textContent='飛到天邊了！前面有五根大柱子。點一下，在中間那根寫字留念。';}
    if(ph==='write'&&pt>2.4){ph='zoom';pt=0;S.T.textContent='咦……鏡頭怎麼一直往後退？';}
    if(ph==='zoom'&&pt>5.4&&!S.fin){S.fin=1;S.T.textContent='';setTimeout(()=>{S.close();finish(got);},300);}}
   else if(ph!=='fly'&&ph!=='fall'){pt+=dt;const slide=Math.min(1,pt/1.6);g.save();const z=ph==='zoom'?Math.max(.34,1-Math.min(1,pt/2.6)*.66):1;g.translate(W*.55,H*.62);g.scale(z,z);g.translate(-W*.55+(1-slide)*(ph==='pil'?W:0),-H*.62);
    if(ph==='zoom'){g.fillStyle='#f0b48e';g.beginPath();g.ellipse(W*.68,H*1.3,W*.33,H*.42,0,0,7);g.fill();g.beginPath();g.ellipse(W*.4,H*1.16,W*.16,H*.1,-.6,0,7);g.fill();}
    pil();if(S.wrote){g.fillStyle='#5a2f1a';g.font=`900 ${Math.round(W*.028)}px "Noto Serif TC",serif`;g.textAlign='center';[...'齊天大聖到此一遊'].forEach((c,i)=>{if(pt>i*.12||ph==='zoom')g.fillText(c,W*.68,H*.46+i*W*.033);});}g.restore();
    if(ph==='pil'&&pt>2&&!S.ask){S.ask=1;S.T.textContent='飛到天邊了！前面有五根大柱子。點一下，在中間那根寫字留念。';}
    if(ph==='write'&&pt>1.8){ph='zoom';pt=0;S.T.textContent='咦……鏡頭怎麼一直往後退？';}
    if(ph==='zoom'&&pt>4&&!S.fin){S.fin=1;S.T.textContent='';setTimeout(()=>{S.close();finish(got);},300);}}
   if(ph==='fall'){pt+=dt;y+=dt*.9;if(pt>1.2){S.close();say([[n,'大王以前也常常摔下來。再試一次就好！']],[['再飛一次',fly],['休息一下']]);return;}}
   if(ph!=='zoom'&&!(big&&ph==='write')){const bx=px,by=y*H;cl(bx,by+26,24,'#ffd76a');const k=im();if(k&&(inv<=0||Math.floor(now/90)%2)){const h=74,w=h*k.naturalWidth/k.naturalHeight;g.drawImage(k,bx-w/2,by-h*.62,w,h);}}
  },(x,yy,S)=>{if(ph==='pil'&&S.ask){ph='write';pt=0;S.wrote=1;S.T.textContent='齊天大聖，到此一遊！';try{SFX.ok();}catch(e){}return;}hold=true;});
  const cv=S.root.querySelector('canvas');['pointerup','pointercancel','pointerleave'].forEach(e=>cv.addEventListener(e,()=>{hold=false;}));};
 const finish=got=>{q().xcloud=1;store();say([['孫悟空','那五根柱子……是手指？'],['小紅帽','你飛了一整天，都還在人家的手心裡。'],['孫悟空','俺老孫一個筋斗十萬八千里耶！'],['小紅帽','路徑長是十萬八千里沒錯。可是你飛出去又飛回來，位移只有從手心到手指那麼一點點。'],['孫悟空','那俺老孫算飛很遠，還是沒飛？'],['小紅帽','路徑長很遠，位移幾乎是零。']].concat(day('xcloud_d',30+got*4)));};
 say([[n,'大王學會筋斗雲了！一個筋斗十萬八千里。'],[n,'他說要飛到天的盡頭，在那裡寫「到此一遊」。你要不要一起去？']],[['出發！',fly],['我怕高']]);}
/* ---------- 開場、結尾 ---------- */
STORY.splice(0,STORY.length,'第五冊　西遊記・花果山','小紅帽找回了一冊又一冊的書頁。\n\n這一次，書頁飄進了一本\n好厚好厚的書。\n封面寫著三個字：《西遊記》。','她追著書頁跳了進去。\n故事裡的人，\n都忘了世界是怎麼運作的。\n\n悟空不知道自己飛了多遠，\n唐僧不知道馬停了為什麼人會飛。','東勝神洲，花果山。\n山頂有一顆石頭，\n曬了好久好久的太陽。\n\n今天，它好像動了一下。');
const EM=[{img:'x_em1',k:'石',c1:'#e8f0dc',c2:'#a9c08a',fg:'#3f5a3a',t:'東勝神洲有一座花果山，山頂有一顆仙石。石頭吸了好多年的日月精華，有一天忽然裂開，蹦出一隻石猴。'},{img:'x_em2',k:'瀑',c1:'#dff0fa',c2:'#8fc3e0',fg:'#2f5f8a',t:'群猴說：誰敢跳進瀑布再出來，就拜他為王。石猴閉上眼睛一跳，發現裡面是一個乾乾爽爽的山洞。大家叫他「美猴王」。'},{img:'x_em3',k:'師',c1:'#e4def0',c2:'#a99ac8',fg:'#4a3a7a',t:'美猴王想要長生不老，划著木筏去找神仙。菩提祖師替他取名「孫悟空」，教他七十二變和筋斗雲。'},{img:'x_em4',k:'山',c1:'#f4dcc0',c2:'#c9895a',fg:'#7a3b2e',t:'悟空本領越來越大，也越來越驕傲。他大鬧天宮，最後被如來佛祖的手掌變成五行山，壓在山下。'}];
const epi=()=>{q().xend=1;save.gold+=150;store();
 say([['混世魔王','不可能……我衝得那麼快，怎麼會停下來？'],['小紅帽','速度再大，只要加速度的方向相反，一秒慢一點，最後就會停。'],['孫悟空','（搶過大刀）這把刀不錯，歸俺了！'],['小猴子','大王萬歲！'],['通背猿猴','從今天起，花果山再也沒有妖怪了。'],['無知獸的黑影','哼……猴子越厲害，就越驕傲。驕傲的人，最不想學新東西……'],['系統','奪回《知識之書》第五冊第 1 章：「走得遠不遠，要看位移」。　💰+150']],null,()=>{
  const g=window.__x7em=EM.slice(3);j9Emaki('大鬧天宮',g,()=>say([['孫悟空','（被壓在山下）喂——小紅孩兒！記得來看我！'],['小紅帽','我叫小紅帽！我明天就來！'],['系統','五百年後。'],['小紅帽','……故事書裡的「明天」也太久了吧？'],['系統','花果山完成！先去海邊找東海龍王聊聊，再搭筋斗雲去下一座島「鷹愁澗」。']]));});return true;};
j9Epi=()=>{if(cleared(5)&&!q().xend)return epi();if(!q().xin){q().xin=1;store();
 j9Emaki('花果山',EM.slice(0,1),()=>say([['系統','咚！小紅帽從書頁裡掉出來，跌在沙灘上。'],['小紅帽','好痛……這裡就是《西遊記》裡面？'],['土地公','（從沙子裡冒出一顆頭）小姑娘，你怎麼從天上掉下來？'],['小紅帽','我在找《知識之書》第五冊的書頁。有一隻黑黑的怪獸把它撕走了。'],['土地公','書頁啊……有幾張飄到山頂那顆仙石旁邊了。'],['土地公','那顆石頭最近怪怪的，半夜會打嗝。'],['小紅帽','石頭會打嗝？那我一定要去看看！'],['系統','沿著路往北走，再往西，找到仙石旁邊的「！」。']]));return true;}return false;};
j9Next=()=>{for(let i=0;i<6;i++)if(!cleared(i))return i;return -1;};j9From=()=>0;
Object.assign(save.quest,{epi:1,epi2:1,epi3:1,epi4:1,epi5:1,dark:1,stranger:2,seen:1,rt1:1});save.tutAdv=true;
{const g0=gainToast;}
/* ---------- 冒險手冊 ---------- */
{const iT=HBT.indexOf('任務'),kill=n=>{const i=HBT.indexOf(n);if(i>=0){HBT.splice(i,1);HB.splice(i,1);}};
HB[iT]=()=>{const n=j9Next(),row=(a,s,h)=>`<div class="card"><div><b>${a}</b> <span class="tag ${s==='進行中'||s==='可回報'?'go1':''}">${s}</span><br><small>${h}</small></div></div>`,Q=q(),sum=save.stars.slice(0,6).reduce((t,v)=>t+(v||0),0),M=MAZES[0],S=save.maze.x1||{got:{}},got=Object.keys(S.got||{}).filter(k=>k[0]==='c').length,all=M.map.join('').split('c').length-1,pc=[0,1,2].filter(i=>Q['xpe'+i]).length;
 return `<h4>主線</h4><div class="card"><div><b>${n<0?X7C.doneTxt:!mazeOK(n)&&save.stars[n-1]>0?'走出「水臟洞」':`第 ${lvName(n)} 關「${LEVELS[n].name}」：找地圖上的「！」`}</b><br><small>花果山 ★${sum} / 18</small></div><button id="hbLv">關卡選單</button></div><h4>迷宮</h4>${mazeShown(M)||Q.x1?row(M.name,Q.x1&&save.gear.xdao?'完成':Q.x1?'已走出':'未走出',`寶箱 ${got} / ${all}　傳說寶物：${save.gear.xdao?'混世大刀':'還沒找到'}`):row('？？？','未發現','繼續冒險就會出現。')}<h4>委託</h4>`+
 [row('弄丟的仙桃',Q.xpeach===2?'完成':pc===3?'可回報':Q.xpeach?'進行中':'未接',Q.xpeach===2?'偷吃猴說他戒桃子了。':Q.xpeach?`找到 ${pc}／3 顆。`:'廣場上有隻猴子很慌張。'),row('放手接桃子',Q.xmicro?'完成':'未完成','3 次接到 2 次。去西邊找放桃子的小猴。'),row('弼馬溫放天馬',Q.xhorse?'完成':'未完成','拿到 6 分。找馬元帥。'),row('重寫生死簿',Q.xjudge?'完成':'未完成','答對判官三題。他在溪的東邊。'),row('飛到天邊',Q.xcloud?'完成':'未完成','通過 1-3 後，找流元帥搭筋斗雲。'),row('廟會・糖葫蘆',Q.xsugar?'完成':'未完成','146 到 160 度沾糖，成功 2 串。'),row('廟會・捏麵人',Q.xdough?'完成':'未完成','走對 3 條路線。'),row('廟會・皮影戲',Q.xshadow?'完成':'未完成','照著 x–t 圖走，3 齣過 2 齣。'),row('祖師三問',Q.xputi?'完成':'未完成','去三星洞道觀，答對三題。'),row('龍宮借兵器',Q.xstaff?'完成':cleared(5)?'可以去了':'未發現','打倒混世魔王後，去海邊找東海龍王。')].join('');};
kill('島嶼');kill('大亂鬥');}
{const b=document.getElementById('bWBr');if(b)b.style.display='none';const s=document.getElementById('bWSave');if(s)s.style.display='none';}
/* ---------- 換島：每座島的星數、寶箱、霧和位置分開存 ---------- */
const ISN=B4?['','糖果屋島','青蛙島','蘋果島','睡美人島','鞋匠島','布萊梅島']:B3?['','大鵬島','銅瓶島','芝麻島','神燈島','木馬島','黃銅城']:B2?['','花田島','鴨塘島','仙境島','鼠鎮島','夜鶯島']:['','花果山','鷹愁澗','高老莊','車遲國','通天河','火焰山','月宮'],OPEN=B4?6:B3?6:B2?5:7;   // OPEN＝做好的島數
const go=k=>{const b=save.x7b=save.x7b||{};b[ISL]={stars:save.stars,chest:save.chest,fog:save.fog,pos:save.pos,end:!!q()['end'+ISL]||!!b[ISL]&&b[ISL].end};const t=b[k]||{};save.hp={};save.stars=t.stars||[];save.chest=t.chest||{};save.fog=t.fog||null;save.pos=t.pos||null;save.x7i=k;store();window.__freeze=1;const nm='前往「'+(ISN[k]||'下一座島')+'」';try{sessionStorage.setItem('fairy2.ld',nm);}catch(e){}if(window.LDSHOW)LDSHOW(nm);setTimeout(()=>location.reload(),60);};
window.x7Go=go;
J9DI.x_nimbus=()=>{const b=save.x7b||{},done=k=>k===ISL?cleared(5):!!(b[k]&&(b[k].stars||[])[5]>0),L=[];for(let k=1;k<=OPEN;k++)if(k!==ISL&&(k===1||done(k-1)))L.push([(B4?'坐船去':'飛去')+'第 '+k+' 島「'+ISN[k]+'」',()=>go(k)]);
 if(B4)return L.length?say([['白鴨','呱！（坐船。一次一班，不等人。）'+(ISL===6&&cleared(5)?'（牠指指東邊，又指指自己短短的腿：那裡太遠，我就送到這裡。）':'')]],[...L,['先不要']]):cleared(5)&&ISL<OPEN?say([['白鴨','呱呱。（牠在水面上畫了幾個字：「下一座島『'+(ISN[ISL+1]||'')+'』，準備中。」）']]):say([['小紅帽','一隻白鴨，拖著一艘小木船。船上寫著：「限重：一個故事的份量。」'],['系統','打倒這座島的島主以後，白鴨就會載你們去下一座島。']]);
 if(B3)return L.length?say([['飛毯','（捲起一個角，拍拍自己的背：上來！）']],[...L,['先不要']]):cleared(5)&&ISL<OPEN?say([['系統','飛毯用流蘇在沙地上寫字：「下一座島『'+(ISN[ISL+1]||'')+'』，準備中。」']]):cleared(5)&&ISL===6?say([['飛毯','（指指北方的黑森林，又指指自己的眼睛：我會等你。）'],['系統','第三冊全部完成！第四冊可以翻開了。']]):say([['小紅帽','飛毯鋪在地上，假裝自己是普通的地毯。'],['系統','打倒這座島的島主以後，飛毯就會載你們去下一座島。']]);
 if(B2)return L.length?say([['燕子','坐穩囉！要去哪裡？']],[...L,['先不要']]):cleared(5)&&ISL<OPEN?say([['燕子','下一座島「'+(ISN[ISL+1]||'')+'」還在整理。等弄好了，我就載你們去。']]):say([['小紅帽','這隻燕子好大！背上可以坐三個人。'],['系統','打倒這座島的島主以後，燕子就會載你們去下一座島。']]);
 if(!L.length)return say([['小紅帽','一朵金色的雲停在這裡，軟綿綿的。'],['系統','打倒這座島的魔王以後，就能搭筋斗雲去下一座島。']]);
 say([['孫悟空','上來上來！俺老孫的筋斗雲，要去哪裡？']],[...L,['先不要']]);};
/* ---------- 開始 ---------- */
const start=(x,y,w,h)=>{window.X7ST=at_(x,y);if(!save.pos||!(save.pos[0]>=X))save.pos=at_(x,y);[P0.x,P0.y]=save.pos;P0.dx=P0.x;P0.dy=P0.y;FOG=null;fogPos='';
 if(typeof save.fog==='string'&&save.fog.length!==w*h)save.fog=null;showPage();if(save.seen)showWorld();};
fogMigrate=()=>{fogReveal(P0.x,P0.y,6);fogSave();};X7C.no=ISL;
{const s0=showWorld;showWorld=function(){const f=!save.seen,r=s0();if(f&&!mz)setTimeout(j9Epi,350);return r;};}
if(B2)J9DI.b_perch=J9DI.c_carpet=J9DI.d_duck=J9DI.x_nimbus;
/* 第五冊：中式寶箱、金箍棒、芭蕉扇 */
if(BOOK===5){for(const [k,c] of [['chest','x_chest'],['chest_open','x_chesto'],['j_chest','x_chest'],['j_chest_open','x_chesto']])if(X7HAVE.includes(c))setPic(k,X7PIC(c));['x_staff','x_fan','x_fan2'].forEach(k=>X7HAVE.includes(k)&&setPic(k,X7PIC(k)));if(ISL===6&&X7HAVE.includes('x_volcano2')){setPic('x_volcF',X7PIC('x_volcano'));setPic('x_volc2',X7PIC('x_volcano2'));}FACE['如意金箍棒']='x_staff';FACE['芭蕉扇']='x_fan';}
window.X7K={DIR,X,at_,q,ISL,setPic,svg,O_,roof,TMP,tintFrom,hs,quiz3,day,start,HAVE:X7HAVE,PIC:X7PIC,PH:X7H,LAY5};
window.X7D={BT:bt,DEC,G,epi,micro,cloudRide,sugar,dough,shadow};
if(ISL===1&&!B2)start(15,25,W,HH);
})();
if(BOOK===4)document.write('<script src="x7/kit.js?v=19"><\/script><script src="b4/b4.js?v=7"><\/script><script src="b4/i'+(save.x7i||1)+'.js?v=19"><\/script>');
else if(BOOK===3)document.write('<script src="x7/kit.js?v=19"><\/script><script src="b3/b3.js?v=7"><\/script><script src="b3/i'+(save.x7i||1)+'.js?v=17"><\/script>');
else if(BOOK===2)document.write('<script src="x7/kit.js?v=19"><\/script><script src="b2/b2.js?v=6"><\/script><script src="b2/i'+(save.x7i||1)+'.js?v=17"><\/script>');
else if((save.x7i||1)>1)document.write('<script src="x7/kit.js?v=19"><\/script><script src="x7/i'+save.x7i+'.js?v=20"><\/script>');
