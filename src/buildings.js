'use strict';
// Prices are base prices. Tap rates are for levels 1, 2 and 3. Wave 0 is existing infrastructure and rewards.
const buildings=[
 {id:"hall",name:"Kantor wali kota",en:"City Hall",size:2,level:1,price:0,tap:null,max:1,kind:"U",group:"Layanan",wave:1,stats:{power:10,water:10,jobs:8},desc:"Pusat pemerintahan kota (gratis). Tampilannya naik mengikuti level kota.",descEn:"City headquarters (free). Evolves as your city levels up."},
 {id:"home",name:"Rumah mungil",en:"House",size:1,level:1,price:350,tap:[1,2,3],max:3,kind:"K",group:"Hunian",wave:1,stats:{beds:18,use:2,cost:3},desc:"Rumah mungil dengan kebun untuk 18 warga.",descEn:"Cozy home with a garden for 18 residents."},
 {id:"power",name:"PLTB",en:"Wind Turbine",size:1,level:1,price:920,tap:null,max:3,kind:"U",group:"Layanan",wave:1,stats:{power:35,jobs:4,cost:16},desc:"Kincir angin memberi 35 unit listrik.",descEn:"Clean turbine generating 35 power units."},
 {id:"pump",name:"Pompa air",en:"Water pump",size:1,level:1,price:460,tap:null,max:3,kind:"U",group:"Layanan",wave:1,stats:{water:20,cost:9,jobs:2},desc:"Memasok 20 unit air dari sumur kota.",descEn:"Supplies 20 units of water."},
 {id:"stall",name:"Warung",en:"Food stall",size:1,level:1,price:320,tap:[2,3,5],max:3,kind:"K",group:"Bisnis",wave:1,stats:{jobs:10,use:2,tax:35},desc:"Warung rumahan dengan 10 lowongan.",descEn:"A family food stall with 10 jobs."},
 {id:"park",name:"Taman kecil",en:"Park",size:1,level:1,price:250,tap:null,max:3,kind:"D",group:"Taman",wave:1,stats:{green:70,cost:4},desc:"Teduhkan jalan dengan pohon sakura.",descEn:"Shade streets with cherry blossom trees."},
 {id:"clinic",name:"Klinik",en:"Clinic",size:2,level:1,price:1100,tap:null,max:3,kind:"U",group:"Layanan",wave:1,stats:{health:250,jobs:15,use:4,cost:22},desc:"Layani kesehatan 250 warga.",descEn:"Healthcare coverage for 250 residents."},
 {id:"family",name:"Rumah keluarga",en:"Family home",size:1,level:2,price:600,tap:[2,3,5],max:3,kind:"K",group:"Hunian",wave:1,stats:{beds:32,use:3,cost:5},desc:"Rumah dua lantai untuk 32 warga.",descEn:"Two floors for 32 residents."},
 {id:"shop",name:"Toko roti",en:"Bakery",size:1,level:2,price:480,tap:[3,5,8],max:3,kind:"K",group:"Bisnis",wave:1,stats:{jobs:15,use:2,tax:54},desc:"Buka 15 lowongan dan jual roti hangat.",descEn:"Creates 15 jobs and sells warm bread."},
 {id:"water",name:"Menara air",en:"Water Tower",size:1,level:2,price:850,tap:null,max:3,kind:"U",group:"Layanan",wave:1,stats:{water:35,jobs:4,cost:14},desc:"Sediakan 35 unit air bersih.",descEn:"Provides 35 units of clean water."},
 {id:"kinder",name:"TK",en:"Kindergarten",size:2,level:2,price:760,tap:null,max:3,kind:"U",group:"Layanan",wave:1,stats:{edu:120,jobs:9,use:3,cost:14},desc:"Pendidikan dini untuk 120 warga.",descEn:"Early learning for 120 residents."},
 {id:"mart",name:"Minimarket",en:"Minimarket",size:2,level:2,price:890,tap:[4,7,10],max:3,kind:"K",group:"Bisnis",wave:1,stats:{jobs:26,use:4,tax:92},desc:"Kebutuhan harian dan 26 lowongan.",descEn:"Daily essentials and 26 jobs."},
 {id:"police",name:"Pos polisi",en:"Police post",size:1,level:3,price:980,tap:null,max:3,kind:"U",group:"Layanan",wave:1,stats:{jobs:10,use:2,cost:14},desc:"Patroli lingkungan meningkatkan rasa aman.",descEn:"Local patrols improve safety."},
 {id:"school",name:"Sekolah",en:"School",size:2,level:3,price:1250,tap:null,max:3,kind:"U",group:"Layanan",wave:1,stats:{edu:250,jobs:20,use:4,cost:28},desc:"Pendidikan untuk kawasan berisi 250 warga.",descEn:"Education coverage for 250 residents."},
 {id:"market",name:"Pasar tradisional",en:"Market",size:2,level:3,price:1280,tap:[6,10,16],max:3,kind:"K",group:"Bisnis",wave:1,stats:{jobs:42,use:6,tax:112},desc:"Pasar segar dengan 42 lowongan.",descEn:"Fresh produce and 42 local jobs."},
 {id:"fire",name:"Pemadam kebakaran",en:"Fire station",size:2,level:3,price:1400,tap:null,max:3,kind:"U",group:"Layanan",wave:1,stats:{jobs:18,use:4,cost:24},desc:"Layanan darurat untuk melindungi warga.",descEn:"Emergency crews protect residents."},
 {id:"bundaran_hi",name:"Bundaran HI",en:"HI Roundabout",size:3,level:3,price:4500,tap:null,max:1,kind:"D",group:"Taman",wave:1,stats:{green:120,cost:20},desc:"Landmark ikonik 3×3. Bonus +8% pemasukan bisnis & +120 ruang hijau.",descEn:"Iconic 3×3 landmark. +8% business revenue & +120 green."},
 {id:"cafe",name:"Kafe",en:"Cafe",size:2,level:4,price:680,tap:[4,7,11],max:3,kind:"K",group:"Bisnis",wave:1,stats:{jobs:22,use:3,tax:76},desc:"Buka 22 lowongan dan tempat nongkrong cozy.",descEn:"Creates 22 jobs and a cozy hangout spot."},
 {id:"solar",name:"Panel surya",en:"Solar panels",size:1,level:4,price:1400,tap:null,max:3,kind:"U",group:"Layanan",wave:1,stats:{power:55,cost:21,jobs:3},desc:"Menyediakan 55 unit listrik tenaga surya.",descEn:"Generates 55 clean power units."},
 {id:"office",name:"Gedung kantor",en:"Office",size:2,level:4,price:1500,tap:[8,14,22],max:3,kind:"K",group:"Bisnis",wave:1,stats:{jobs:65,use:8,tax:144},desc:"Beri pekerjaan untuk 65 warga.",descEn:"Provides jobs for 65 residents."},
 {id:"flat",name:"Apartemen",en:"Apartment",size:2,level:4,price:1200,tap:[3,5,8],max:3,kind:"K",group:"Hunian",wave:1,stats:{beds:70,use:8,cost:18},desc:"Hunian bertingkat untuk 70 warga.",descEn:"Multi-story housing for 70 residents."},
 {id:"bus_stop",name:"Halte bus",en:"Bus stop",size:1,level:5,price:700,tap:null,max:3,kind:"U",group:"Layanan",wave:1,stats:{jobs:3,use:1,cost:7},desc:"Halte teduh memudahkan perjalanan warga.",descEn:"Sheltered stops make commuting easier."},
 {id:"fountain",name:"Air mancur",en:"Fountain",size:1,level:5,price:450,tap:null,max:3,kind:"D",group:"Taman",wave:1,stats:{green:110,use:1,cost:10},desc:"Ruang bermain dengan kolam bertingkat.",descEn:"Plaza with a tiered water fountain."},
 {id:"library",name:"Perpustakaan",en:"Library",size:2,level:5,price:1650,tap:null,max:3,kind:"U",group:"Layanan",wave:1,stats:{edu:320,jobs:14,use:4,cost:24},desc:"Ruang baca dan pendidikan untuk 320 warga.",descEn:"Reading and learning for 320 residents."},
 {id:"road",name:"Jalan",en:"Road",size:1,level:1,price:50,tap:null,max:1,kind:"U",group:"Jalan",wave:0,stats:{cost:1},desc:"Hubungkan lahan dengan jaringan jalan utama.",descEn:"Connect land to the main road network."},
 {id:"love",name:"Taman cinta",en:"Heart Park",size:1,level:1,price:800,tap:null,max:3,kind:"D",group:"Taman",wave:0,stats:{green:170,cost:14},desc:"Taman berbentuk hati untuk memperindah kota.",descEn:"Heart-shaped garden to brighten your city."},
 {id:"xmas_tree",name:"Pohon Natal",en:"Christmas Tree",size:1,level:1,price:0,tap:null,max:1,kind:"D",group:null,wave:0,stats:{green:140,cost:0},desc:"Hadiah kenangan Natal tahunan (tidak bisa dibeli). Gratis dipindah, 0 biaya & 0 koin.",descEn:"Annual holiday keepsake (cannot be bought). Free to move, 0 upkeep."},
 {id:"bridge",name:"Jembatan",en:"Bridge",size:1,level:1,price:0,tap:null,max:1,kind:"U",group:null,wave:0,stats:{},desc:"Penghubung dua sisi sungai.",descEn:"Connects both sides of the river."},
 {id:"move",name:"Pindah",en:"Move",size:1,level:1,price:0,tap:null,max:1,kind:"tool",group:"Pindah",wave:0,stats:{},desc:"Pindahkan bangunan ke lokasi baru tanpa mereset level atau koin.",descEn:"Relocate a building without resetting level or coins."},
 {id:"clear",name:"Bongkar",en:"Remove",size:1,level:1,price:0,tap:null,max:1,kind:"tool",group:"Bongkar",wave:0,stats:{},desc:"Kembalikan 50% dari biaya konstruksi.",descEn:"Refunds 50% of construction cost."},
 {id:"future_cherry_tree",name:"Pohon sakura",en:"Cherry tree",size:1,level:2,price:180,tap:null,max:3,kind:"D",group:"Taman",wave:2,stats:{green:45,cost:2},desc:"Pohon sakura rindang untuk memperindah sudut kota.",descEn:"Blossoming cherry tree to brighten street corners."},
 {id:"future_bench",name:"Bangku taman",en:"Bench",size:1,level:3,price:140,tap:null,max:3,kind:"D",group:"Taman",wave:2,stats:{green:35,cost:1},desc:"Bangku kayu taman tempat warga bersantai sejenak.",descEn:"Wooden park bench where citizens pause and relax."},
 {id:"future_streetlight",name:"Lampu hias",en:"Streetlight",size:1,level:3,price:160,tap:null,max:3,kind:"D",group:"Taman",wave:2,stats:{green:30,use:1,cost:2},desc:"Lampu jalan hias yang menerangi kota saat malam.",descEn:"Ornate streetlamp that glows warmly at night."},
 {id:"future_asphalt_road",name:"Jalan aspal",en:"Asphalt road",size:1,level:2,price:80,tap:null,max:1,kind:"U",group:"Jalan",wave:2,stats:{cost:2},desc:"Jalan aspal rapi untuk menghubungkan kawasan kota.",descEn:"Smooth paved asphalt road linking city districts."},
 {id:"future_sidewalk",name:"Trotoar",en:"Sidewalk",size:1,level:2,price:70,tap:null,max:1,kind:"U",group:"Jalan",wave:2,stats:{green:15,cost:1},desc:"Jalur pejalan kaki berbatu yang asri dan nyaman.",descEn:"Cozy cobblestone walkway that adds greenery."},
 {id:"future_bridge",name:"Jembatan",en:"Bridge",size:1,level:3,price:180,tap:null,max:1,kind:"U",group:"Jalan",wave:2,stats:{cost:2},desc:"Pasang di petak sungai untuk membuka jalan ke seberang.",descEn:"Place on river tiles to link roads across the water."},
 {id:"future_traffic_light",name:"Lampu lalu lintas",en:"Traffic light",size:1,level:4,price:160,tap:null,max:1,kind:"U",group:"Jalan",wave:2,stats:{cost:3},desc:"Persimpangan dengan lampu lalu lintas dan zebra cross.",descEn:"Intersection tile with overhead traffic signals and crosswalks."},
 {id:"future_flower_garden",name:"Taman bunga",en:"Flower garden",size:1,level:4,price:320,tap:null,max:3,kind:"D",group:"Taman",wave:2,stats:{green:90,cost:5},desc:"Hamparan bunga warna-warni yang menyegarkan mata.",descEn:"Colorful flower beds bringing vibrant charm."},
 {id:"future_garden_home",name:"Rumah dengan taman",en:"Garden home",size:2,level:4,price:1150,tap:[4,7,11],max:3,kind:"K",group:"Hunian",wave:2,stats:{beds:48,green:55,use:4,cost:9},desc:"Rumah asri berhalaman luas untuk 48 warga sekaligus menambah ruang hijau.",descEn:"Spacious garden home for 48 residents with greenery."},
 {id:"future_boarding_house",name:"Kos-kosan",en:"Boarding house",size:2,level:4,price:980,tap:[4,7,11],max:3,kind:"K",group:"Hunian",wave:2,stats:{beds:56,use:5,cost:11},desc:"Kos-kosan nyaman dua lantai untuk 56 warga pekerja.",descEn:"Cozy two-story boarding house for 56 residents."},
 {id:"future_flats",name:"Rumah susun",en:"Flats",size:2,level:5,price:1450,tap:[4,7,12],max:3,kind:"K",group:"Hunian",wave:2,stats:{beds:92,use:9,cost:20},desc:"Rumah susun bertingkat berkapasitas tinggi untuk 92 warga.",descEn:"High-capacity multi-story flats for 92 residents."},
 {id:"future_playground",name:"Taman bermain",en:"Playground",size:2,level:5,price:680,tap:null,max:3,kind:"D",group:"Taman",wave:2,stats:{green:165,cost:9},desc:"Taman bermain ceria dengan perosotan dan ayunan.",descEn:"Cheerful playground with slides and swings."},
 {id:"future_ice_cream_stand",name:"Kedai es krim",en:"Ice cream stand",size:1,level:5,price:520,tap:[3,5,8],max:3,kind:"K",group:"Bisnis",wave:2,stats:{jobs:12,use:2,tax:58,green:15},desc:"Kedai es krim manis dengan 12 lowongan kerja.",descEn:"Sweet ice cream kiosk with 12 local jobs."},
 {id:"future_florist",name:"Toko bunga",en:"Florist",size:1,level:5,price:580,tap:[3,6,9],max:3,kind:"K",group:"Bisnis",wave:2,stats:{jobs:14,use:2,tax:64,green:30},desc:"Toko bunga segar dengan 14 lowongan dan nuansa hijau.",descEn:"Fresh flower boutique with 14 jobs and garden charm."},
 {id:"future_highway",name:"Jalan raya",en:"Highway",size:1,level:5,price:220,tap:null,max:1,kind:"U",group:"Jalan",wave:2,stats:{cost:4},desc:"Jalan raya lebar berlajur ganda untuk lalu lintas padat.",descEn:"Wide multi-lane expressway for busy city routes."},
 {id:"future_restaurant",name:"Restoran",en:"Restaurant",size:2,level:6,price:1350,tap:[7,12,18],max:3,kind:"K",group:"Bisnis",wave:2,stats:{jobs:38,use:5,tax:126},desc:"Restoran keluarga hangat dengan 38 lowongan kerja.",descEn:"Warm family restaurant creating 38 jobs."},
 {id:"future_bookstore",name:"Toko buku",en:"Bookstore",size:1,level:6,price:720,tap:[4,7,11],max:3,kind:"K",group:"Bisnis",wave:2,stats:{jobs:16,edu:45,use:2,tax:78},desc:"Toko buku cozy dengan 16 lowongan dan bonus pendidikan.",descEn:"Cozy bookstore with 16 jobs and an education boost."},
 {id:"future_boutique",name:"Butik",en:"Boutique",size:1,level:6,price:840,tap:[5,8,13],max:3,kind:"K",group:"Bisnis",wave:2,stats:{jobs:18,use:3,tax:90},desc:"Butik busana bergaya dengan 18 lowongan kerja.",descEn:"Stylish fashion boutique offering 18 jobs."},
 {id:"future_treehouse",name:"Rumah pohon",en:"Treehouse",size:1,level:6,price:480,tap:null,max:3,kind:"D",group:"Taman",wave:2,stats:{green:115,cost:6},desc:"Rumah pohon mungil di rimbunnya dahan hijau.",descEn:"Whimsical timber treehouse nestled in lush branches."},
 {id:"future_gazebo",name:"Gazebo",en:"Gazebo",size:1,level:6,price:420,tap:null,max:3,kind:"D",group:"Taman",wave:2,stats:{green:105,cost:5},desc:"Gazebo taman teduh untuk berteduh dan berbincang.",descEn:"Shaded garden pavilion for peaceful gatherings."},
 {id:"future_fish_pond",name:"Kolam ikan",en:"Fish pond",size:2,level:6,price:760,tap:null,max:3,kind:"D",group:"Taman",wave:2,stats:{green:185,cost:10},desc:"Kolam ikan koi jernih dengan jembatan kayu mungil.",descEn:"Serene koi pond with lily pads and a wooden footbridge."},
 {id:"future_fishing_pier",name:"Dermaga pemancingan",en:"Fishing pier",size:2,level:6,price:820,tap:null,max:3,kind:"D",group:"Taman",wave:2,stats:{green:195,cost:11},desc:"Dermaga kayu santai untuk memancing di tepi air.",descEn:"Scenic wooden pier for relaxing lakeside fishing."},
 {id:"future_parking_lot",name:"Parkiran",en:"Parking lot",size:2,level:6,price:950,tap:null,max:3,kind:"U",group:"Layanan",wave:2,stats:{jobs:8,use:2,cost:11},desc:"Area parkir tertata yang mendukung kenyamanan layanan kota.",descEn:"Organized parking plaza supporting local city services."},
 {id:"future_post_office",name:"Kantor pos",en:"Post office",size:1,level:6,price:1050,tap:null,max:3,kind:"U",group:"Layanan",wave:2,stats:{jobs:16,use:3,cost:15},desc:"Kantor pos kota dengan 16 lowongan dan bonus layanan warga.",descEn:"Civic post office with 16 jobs and local service boost."},
 {id:"future_salon",name:"Salon",en:"Salon",size:1,level:7,price:920,tap:[5,9,14],max:3,kind:"K",group:"Bisnis",wave:2,stats:{jobs:20,use:3,tax:98},desc:"Salon dan pangkas rambut modern dengan 20 lowongan.",descEn:"Modern beauty salon and barbershop with 20 jobs."},
 {id:"future_garage",name:"Bengkel",en:"Garage",size:2,level:7,price:1600,tap:[8,14,22],max:3,kind:"K",group:"Bisnis",wave:2,stats:{jobs:50,use:6,tax:152},desc:"Bengkel otomotif lengkap dengan 50 lowongan kerja.",descEn:"Full-service auto garage providing 50 jobs."},
 {id:"future_statue",name:"Patung",en:"Statue",size:1,level:7,price:620,tap:null,max:3,kind:"D",group:"Taman",wave:2,stats:{green:145,cost:7},desc:"Patung monumen kota di atas pelataran marmer.",descEn:"Civic monument sculpture on a marble plaza."},
 {id:"future_hospital",name:"Rumah sakit",en:"Hospital",size:3,level:6,kind:"U",group:"Layanan",wave:3},
 {id:"factory_s",name:"Pabrik",en:"Factory",size:3,level:6,kind:"K",group:"Bisnis",wave:3},
 {id:"future_mall",name:"Mall",en:"Mall",size:3,level:7,kind:"K",group:"Bisnis",wave:3},
 {id:"future_bus_terminal",name:"Terminal bus",en:"Bus terminal",size:3,level:7,kind:"U",group:"Layanan",wave:3},
 {id:"future_train_station",name:"Stasiun kereta",en:"Train station",size:3,level:7,kind:"U",group:"Layanan",wave:3},
 {id:"future_waste_treatment",name:"Pengolahan sampah",en:"Waste treatment",size:2,level:7,kind:"U",group:"Layanan",wave:3},
 {id:"future_sewage_plant",name:"Pengolahan air limbah",en:"Sewage plant",size:2,level:7,kind:"U",group:"Layanan",wave:3},
 {id:"pltn",name:"PLTN",en:"Nuclear plant",size:3,level:8,kind:"U",group:"Layanan",wave:3},
 {id:"future_apartment_tower",name:"Menara apartemen",en:"Apartment tower",size:3,level:8,kind:"K",group:"Hunian",wave:3},
 {id:"future_cinema",name:"Bioskop",en:"Cinema",size:3,level:8,kind:"K",group:"Bisnis",wave:3},
 {id:"future_port",name:"Pelabuhan",en:"Port",size:3,level:8,kind:"U",group:"Layanan",wave:3},
 {id:"future_clock_tower",name:"Menara jam",en:"Clock tower",size:1,level:8,kind:"D",group:"Taman",wave:3},
 {id:"future_riverside_villa",name:"Vila tepi sungai",en:"Riverside villa",size:2,level:9,kind:"K",group:"Hunian",wave:3},
 {id:"future_hotel",name:"Hotel",en:"Hotel",size:3,level:9,kind:"K",group:"Bisnis",wave:3},
 {id:"future_university",name:"Universitas",en:"University",size:3,level:9,kind:"U",group:"Layanan",wave:3},
 {id:"future_mini_zoo",name:"Kebun binatang mini",en:"Mini zoo",size:4,level:9,kind:"K",group:"Bisnis",wave:3},
 {id:"future_theme_park_gate",name:"Gerbang taman hiburan",en:"Theme park gate",size:3,level:5,kind:"U",group:"Taman",wave:4},
 {id:"future_ticket_booth",name:"Loket tiket",en:"Ticket booth",size:1,level:5,kind:"T",group:"Taman",wave:4},
 {id:"future_candy_floss",name:"Kios gulali",en:"Candy floss",size:1,level:5,kind:"T",group:"Taman",wave:4},
 {id:"future_popcorn_stand",name:"Kios popcorn",en:"Popcorn stand",size:1,level:5,kind:"T",group:"Taman",wave:4},
 {id:"future_drinks_stand",name:"Kios minuman",en:"Drinks stand",size:1,level:5,kind:"T",group:"Taman",wave:4},
 {id:"future_restroom",name:"Toilet",en:"Restroom",size:1,level:5,kind:"U",group:"Taman",wave:4},
 {id:"future_info_booth",name:"Pusat informasi",en:"Info booth",size:1,level:5,kind:"U",group:"Taman",wave:4},
 {id:"future_carousel",name:"Komidi putar",en:"Carousel",size:2,level:5,kind:"T",group:"Taman",wave:4},
 {id:"future_swing_ride",name:"Ontang-anting",en:"Swing ride",size:2,level:5,kind:"T",group:"Taman",wave:4},
 {id:"future_ferris_wheel",name:"Bianglala",en:"Ferris wheel",size:3,level:6,kind:"T",group:"Taman",wave:4},
 {id:"future_bumper_cars",name:"Bom-bom car",en:"Bumper cars",size:3,level:6,kind:"T",group:"Taman",wave:4},
 {id:"future_doll_castle",name:"Istana boneka",en:"Doll castle",size:3,level:6,kind:"T",group:"Taman",wave:4},
 {id:"future_teacups",name:"Cangkir putar",en:"Teacups",size:2,level:6,kind:"T",group:"Taman",wave:4},
 {id:"future_mini_train",name:"Kereta mini",en:"Mini train",size:2,level:6,kind:"T",group:"Taman",wave:4},
 {id:"future_gift_shop",name:"Toko suvenir",en:"Gift shop",size:1,level:6,kind:"T",group:"Taman",wave:4},
 {id:"future_ring_toss",name:"Stan permainan lempar",en:"Ring toss",size:1,level:6,kind:"T",group:"Taman",wave:4},
 {id:"future_photo_booth",name:"Photo booth",en:"Photo booth",size:1,level:6,kind:"T",group:"Taman",wave:4},
 {id:"future_pirate_ship",name:"Kora-kora",en:"Pirate ship",size:3,level:7,kind:"T",group:"Taman",wave:4},
 {id:"future_haunted_house",name:"Rumah hantu",en:"Haunted house",size:3,level:7,kind:"T",group:"Taman",wave:4},
 {id:"future_junior_coaster",name:"Coaster anak",en:"Junior coaster",size:3,level:7,kind:"T",group:"Taman",wave:4},
 {id:"future_water_slide",name:"Seluncuran air",en:"Water slide",size:3,level:7,kind:"T",group:"Taman",wave:4},
 {id:"future_go_karts",name:"Go-kart",en:"Go-karts",size:3,level:7,kind:"T",group:"Taman",wave:4},
 {id:"future_show_stage",name:"Panggung pertunjukan",en:"Show stage",size:3,level:7,kind:"T",group:"Taman",wave:4},
 {id:"future_zipline",name:"Flying fox",en:"Zipline",size:2,level:7,kind:"T",group:"Taman",wave:4},
 {id:"future_wooden_coaster",name:"Coaster kayu",en:"Wooden coaster",size:4,level:8,kind:"T",group:"Taman",wave:4},
 {id:"future_river_rafting",name:"Arung jeram",en:"River rafting",size:4,level:8,kind:"T",group:"Taman",wave:4},
 {id:"future_wave_pool",name:"Kolam ombak",en:"Wave pool",size:4,level:8,kind:"T",group:"Taman",wave:4},
 {id:"future_drop_tower",name:"Menara jatuh bebas",en:"Drop tower",size:2,level:8,kind:"T",group:"Taman",wave:4},
 {id:"future_4d_cinema",name:"Bioskop 4D",en:"4D cinema",size:3,level:8,kind:"T",group:"Taman",wave:4},
 {id:"future_steel_coaster",name:"Coaster baja",en:"Steel coaster",size:4,level:9,kind:"T",group:"Taman",wave:4},
 {id:"future_water_coaster",name:"Coaster air",en:"Water coaster",size:4,level:9,kind:"T",group:"Taman",wave:4},
 {id:"future_mini_airport",name:"Bandara mini",en:"Mini airport",size:4,level:10,kind:"U",group:"Layanan",wave:4},
 {id:"monas",name:"Monas",en:"Monas",size:3,level:8,kind:"D",group:"Taman",wave:5},
 {id:"future_lighthouse",name:"Mercusuar",en:"Lighthouse",size:2,level:8,kind:"D",group:"Taman",wave:5},
 {id:"future_love_bridge",name:"Jembatan cinta",en:"Love bridge",size:2,level:9,kind:"D",group:"Taman",wave:5},
 {id:"future_observatory",name:"Observatorium",en:"Observatory",size:3,level:9,kind:"D",group:"Taman",wave:5},
 {id:"istana_presiden",name:"Istana Presiden",en:"Presidential Palace",size:4,level:10,kind:"D",group:"Taman",wave:5},
 {id:"future_stadium",name:"Stadion",en:"Stadium",size:4,level:10,kind:"D",group:"Taman",wave:5},
 {id:"future_happy_pixel_monument",name:"Monumen Happy Pixel",en:"Happy Pixel Monument",size:3,level:10,kind:"D",group:"Taman",wave:5}
];
const ACTIVE_WAVE=2;
const ROAD_TYPES=new Set(['road','bridge','future_asphalt_road','future_sidewalk','future_bridge','future_traffic_light','future_highway']);
const isRoad=t=>ROAD_TYPES.has(t);
const isBridge=t=>t==='bridge'||t==='future_bridge';
const isDragRoad=t=>isRoad(t)&&!isBridge(t);
const buildingById=Object.fromEntries(buildings.map(b=>[b.id,b]));
const types={},enTypes={},tapRates={},tileSizes={},lockedTeasers={},decorTypes=new Set();
const groups={Jalan:[],Hunian:[],Bisnis:[],Layanan:[],Taman:[],Pindah:[],Bongkar:[]};
for(const b of buildings){
 types[b.id]=[b.name,b.price||0,b.desc||'Segera hadir',b.stats||{}];
 enTypes[b.id]=[b.en,b.descEn||'Coming soon'];
 tileSizes[b.id]=b.size;
 if(b.group)groups[b.group].push(b.id);
 if(b.wave>ACTIVE_WAVE)lockedTeasers[b.id]={lvl:b.level,wave:b.wave};
 if(b.tap)tapRates[b.id]=[0,...b.tap];
 if(b.kind==='D')decorTypes.add(b.id);
}
function levelLocked(t,level){
 return level<(buildingById[t]?.level||1);
}
const supplyType=t=>['power','water','pump','solar','hall'].includes(t);
const needsService=t=>!!buildingById[t]?.stats?.use&&!decorTypes.has(t);
