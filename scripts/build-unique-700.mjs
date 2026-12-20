import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

// Master catalog (700 unique items across 33 categories):
// #271 updated from repeated "Shiv Chalisa" -> "Kanakadhara Stotram Book"
// #552 updated from repeated "Wooden Temple Pillar Set" -> "Brass Mandap Kalash Pillar"
const MASTER_TEXT = `
01. DAILY POOJA, TILAK & CHANDAN
1. Red Kumkum Powder
2. Maroon Kumkum Powder
3. Roli Powder
4. Haldi Powder
5. Whole Haldi
6. Sindoor
7. Orange Sindoor
8. Chandan Powder
9. White Chandan Paste
10. Red Chandan Powder
11. Ashtagandha Powder
12. Gopi Chandan
13. Vibhuti – Bhasma
14. Bhasma Tilak
15. Akshat Rice
16. Yellow Akshat Rice
17. Abir Powder
18. Gulal Powder
19. Kesar – Saffron
20. Pooja Ittar

02. DIYA, AGARBATTI & FRAGRANCE
21. Cotton Pooja Batti
22. Round Cotton Wicks
23. Long Cotton Wicks
24. Ghee Diya Wicks
25. Panchmukhi Diya Wicks
26. Brass Diya
27. Silver Diya
28. Mitti Diya
29. Akhand Jyot Diya
30. Panchmukhi Brass Diya
31. Floating Diyas
32. Ghee for Pooja
33. Sesame Oil
34. Mustard Oil
35. Camphor
36. Bhimseni Kapoor
37. Pooja Agarbatti
38. Sandalwood Agarbatti
39. Dhoop Sticks
40. Sambrani Cups

03. POOJA BARTAN & ACCESSORIES
41. Brass Pooja Thali
42. Stainless Steel Pooja Thali
43. Silver Pooja Thali
44. Panchpatra
45. Achmani Spoon
46. Brass Kalash
47. Copper Kalash
48. Silver Kalash
49. Brass Lota
50. Copper Lota
51. Pooja Ghanti
52. Brass Shankh
53. Dakshinavarti Shankh
54. Aarti Diya Stand
55. Kapoor Aarti Holder
56. Brass Panch Aarti
57. Pooja Katori Set
58. Brass Pooja Spoon
59. Pooja Water Pot
60. Pooja Plate with Stand

04. HOME MANDIR & DECORATION
61. Wooden Home Mandir
62. Marble Home Mandir
63. Brass Temple
64. Wall Mounted Mandir
65. Portable Pooja Mandir
66. Wooden Pooja Chowki
67. Marble Chowki
68. Red Pooja Aasan
69. Yellow Pooja Aasan
70. Velvet Pooja Aasan
71. Mandir Backdrop
72. Decorative Temple Arch
73. Mandir LED Light
74. Om Wall Hanging
75. Swastik Wall Hanging
76. Shubh Labh Stickers
77. Decorative Pooja Toran
78. Flower Door Toran
79. Mandir Curtain
80. Pooja Chowki Cover

05. FLOWERS, LEAVES & NATURAL OFFERINGS
81. Artificial Marigold Flowers
82. Fresh Marigold Flowers
83. Rose Petals
84. Lotus Flowers
85. Jasmine Flowers
86. Hibiscus Flowers
87. Artificial Flower Garland
88. Fresh Flower Garland
89. Bel Patra
90. Tulsi Leaves
91. Durva Grass
92. Mango Leaves
93. Ashoka Leaves
94. Banana Leaves
95. Bilva Mala
96. Lotus Seed Garland
97. Rose Garland
98. Marigold Garland
99. Flower Petal Pooja Pack
100. Decorative Flower Basket

06. BHOG, PRASAD & POOJA FOOD
101. Mishri
102. Batasha
103. Kheel
104. Panchmeva
105. Makhana
106. Dry Dates
107. Almonds
108. Cashew Nuts
109. Raisins
110. Dry Coconut
111. Whole Coconut
112. Coconut Powder
113. Pooja Supari
114. Betel Leaves
115. Cloves
116. Green Cardamom
117. Jaggery
118. Pooja Sugar
119. Panchamrit Ingredients Kit
120. Prasad Packing Boxes

07. POOJA KALASH & SACRED MATERIALS
121. Gangajal Bottle
122. Narmada Jal Bottle
123. Sacred Pooja Water Bottle
124. Mauli – Kalawa
125. Red Sacred Thread
126. Yellow Sacred Thread
127. Janeu – Yagyopavit
128. Raksha Sutra
129. Pooja Coins
130. Silver Pooja Coins
131. Copper Pooja Coins
132. Navadhanya Seeds
133. Navratna Stones Set
134. Panchaloha Set
135. Gomti Chakra
136. Kaudi Shells
137. Cowrie Shell Set
138. Betel Nut Set
139. Mango Leaf Kalash Set
140. Pooja Sankalp Kit

08. HINDU GOD & GODDESS IDOLS
141. Lord Shiva Marble Murti
142. Shivling Murti
143. Nandi Maharaj Murti
144. Lord Ganesha Brass Murti
145. Lord Ganesha Marble Murti
146. Bal Gopal Murti
147. Radha Krishna Murti
148. Lord Krishna Murti
149. Lord Ram Murti
150. Sita Ram Murti
151. Hanuman Ji Murti
152. Maa Durga Murti
153. Maa Lakshmi Murti
154. Maa Saraswati Murti
155. Maa Parvati Murti
156. Maa Kali Murti
157. Lord Vishnu Murti
158. Shaligram Shila
159. Surya Dev Murti
160. Navgraha Murti Set

09. DEITY CLOTHES & SHRINGAR
161. Bal Gopal Poshak
162. Laddu Gopal Dress
163. Radha Rani Lehenga
164. Krishna Dhoti
165. Krishna Pitambar
166. Shiv Ji Vastra
167. Ganesh Ji Vastra
168. Mata Rani Chunri
169. Red Mata Chunri
170. Yellow Mata Chunri
171. Deity Mukut
172. Krishna Mor Pankh Mukut
173. Laddu Gopal Pagdi
174. Deity Jewellery Set
175. Deity Haar
176. Deity Bansuri
177. Deity Bajuband
178. Deity Payal
179. Deity Singhasan
180. Deity Shringar Kit

10. SHIV JI SPECIAL POOJA PRODUCTS
181. Narmadeshwar Shivling
182. Parad Shivling
183. Marble Shivling
184. Crystal Shivling
185. Brass Shivling
186. Shivling Jaladhari
187. Shivling Abhishek Pot
188. Copper Abhishek Lota
189. Brass Abhishek Vessel
190. Shivling Shringi
191. Bel Patra Pooja Set
192. Rudraksha Shiv Mala
193. Shiv Ji Trishul
194. Damru
195. Shiv Ji Photo Frame
196. Shiv Chalisa Book
197. Mahamrityunjaya Mantra Book
198. Shiv Pooja Samagri Kit
199. Rudrabhishek Kit
200. Shivratri Pooja Kit

11. MALA, JAAP & SPIRITUAL PRODUCTS
201. Rudraksha Mala
202. Five Mukhi Rudraksha Mala
203. One Mukhi Rudraksha Replica
204. Tulsi Mala
205. Chandan Mala
206. Sphatik Mala
207. Kamal Gatta Mala
208. Vaijayanti Mala
209. Lotus Seed Jaap Mala
210. Red Sandalwood Mala
211. White Sandalwood Mala
212. Crystal Jaap Mala
213. Rudraksha Bracelet
214. Tulsi Bracelet
215. Sphatik Bracelet
216. Digital Jaap Counter
217. Manual Tally Counter
218. Jaap Mala Bag
219. Mala Storage Box
220. Meditation Aasan

12. HAVAN & YAGYA SAMAGRI
221. Havan Samagri Packet
222. Havan Kund
223. Copper Havan Kund
224. Brass Havan Kund
225. Havan Wood – Samidha
226. Mango Wood Havan Sticks
227. Havan Ghee
228. Havan Kapoor
229. Guggul
230. Loban
231. Havan Coconut
232. Havan Herbs Mix
233. Black Sesame Seeds
234. White Sesame Seeds
235. Barley – Jau
236. Havan Rice
237. Havan Dried Herbs
238. Gomay Havan Cakes
239. Havan Spoon – Sruva
240. Havan Pooja Kit

13. FESTIVAL & SPECIAL POOJA KITS
241. Ganesh Chaturthi Pooja Kit
242. Diwali Lakshmi Pooja Kit
243. Ganesh Pooja Samagri Kit
244. Satyanarayan Pooja Kit
245. Navratri Pooja Kit
246. Durga Ashtami Pooja Kit
247. Karwa Chauth Pooja Kit
248. Hartalika Teej Pooja Kit
249. Vat Savitri Pooja Kit
250. Janmashtami Pooja Kit
251. Ram Navami Pooja Kit
252. Maha Shivratri Pooja Kit
253. Shravan Somvar Pooja Kit
254. Somvati Amavasya Pooja Kit
255. Hanuman Jayanti Pooja Kit
256. Saraswati Pooja Kit
257. Vishwakarma Pooja Kit
258. Dhanteras Pooja Kit
259. Bhai Dooj Pooja Kit
260. Griha Pravesh Pooja Kit

14. HINDU GRANTH & RELIGIOUS BOOKS
261. Bhagavad Gita
262. Shrimad Bhagwat Mahapuran
263. Ramcharitmanas
264. Valmiki Ramayana
265. Shiv Puran
266. Vishnu Puran
267. Garud Puran
268. Devi Bhagwat Puran
269. Durga Saptashati
270. Hanuman Chalisa
271. Kanakadhara Stotram Book
272. Durga Chalisa
273. Ganesh Chalisa
274. Vishnu Sahasranama Book
275. Lalita Sahasranama Book
276. Sundarkand Book
277. Aarti Sangrah
278. Mantra Sangrah
279. Vrat Katha Book
280. Hindu Panchang Calendar

15. YANTRA & RELIGIOUS SYMBOLS
281. Shree Yantra
282. Kuber Yantra
283. Navgraha Yantra
284. Maha Mrityunjaya Yantra
285. Ganesh Yantra
286. Durga Yantra
287. Lakshmi Yantra
288. Saraswati Yantra
289. Hanuman Yantra
290. Vastu Yantra
291. Om Symbol
292. Swastik Symbol
293. Trishul Wall Decor
294. Nandi Wall Decor
295. Sacred Shankh Decor
296. Brass Garuda Statue
297. Brass Deepak Wall Hanging
298. Temple Bell Wall Hanging
299. Religious Photo Frame
300. God and Goddess Calendar

16. POOJA STORAGE & CLEANING
301. Pooja Samagri Storage Box
302. Kumkum Storage Box
303. Sindoor Dani
304. Haldi Dani
305. Chandan Dani
306. Brass Pooja Container Set
307. Silver Pooja Container Set
308. Pooja Basket
309. Pooja Thali Storage Bag
310. Pooja Mat
311. Mandir Cleaning Cloth
312. Brass Cleaning Powder
313. Copper Cleaning Powder
314. Pooja Vessel Cleaning Brush
315. Agarbatti Stand
316. Dhoop Dani
317. Brass Dhoop Burner
318. Kapoor Dani
319. Matchbox Holder
320. Pooja Samagri Organiser

17. ADDITIONAL RELIGIOUS PRODUCTS
321. Shankh Stand
322. Brass Charan Paduka
323. Silver Charan Paduka
324. Kamdhenu Cow and Calf Statue
325. Kalpavriksha Religious Statue
326. Akhand Jyot Glass Cover
327. Pooja Aarti Book Stand
328. Temple Prasad Distribution Box

18. PREMIUM POOJA UTENSILS & METALWARE
329. Silver Abhishek Patra
330. Brass Arghya Patra
331. Copper Arghya Patra
332. Brass Jal Patra
333. Silver Panchpatra Set
334. Brass Uddharini Spoon
335. Copper Uddharini Spoon
336. Brass Akhand Deep Stand
337. Silver Akhand Deep
338. Brass Deep Lakshmi Stand
339. Brass Seven-Wick Diya
340. Brass Lotus Diya
341. Brass Peacock Diya
342. Brass Hanging Diya
343. Silver Aarti Plate
344. Brass Aarti Plate with Handle
345. Copper Pooja Bowl Set
346. Brass Pooja Tray Set
347. Silver Pooja Kalash
348. Brass Pooja Water Sprinkler
349. Brass Pooja Incense Bowl
350. Copper Havan Aahuti Spoon

19. SPECIAL DIYA, DHOOP & FRAGRANCE
351. Cow Ghee Diya
352. Herbal Diya Oil
353. Panchdeep Oil
354. Diya Decoration Stickers
355. Diya Cotton Wick Roll
356. Long Akhand Jyot Batti
357. Round Akhand Jyot Batti
358. Lotus Shape Mitti Diya
359. Decorative Painted Diya
360. Terracotta Diya Set
361. Electric Pooja Diya
362. Rechargeable LED Diya
363. Brass Dhoop Burner with Lid
364. Wooden Dhoop Stand
365. Guggal Dhoop Cups
366. Herbal Dhoop Cones
367. Rose Dhoop Cones
368. Sandalwood Dhoop Cones
369. Natural Loban Resin
370. Pooja Fragrance Oil

20. SHIV JI & RUDRABHISHEK SPECIAL
371. Silver Shivling
372. Black Stone Shivling
373. Crystal Narmada Shivling
374. Shivling Abhishek Tray
375. Shivling Copper Jalhari
376. Shivling Brass Jalhari
377. Shivling Flower Garland
378. Shivling Vastra Set
379. Shivling Sacred Thread
380. Shivling Chandan Paste
381. Shiv Ji Rudraksha Crown
382. Shiv Ji Brass Face Mask
383. Shiv Ji Trishul Stand
384. Shiv Ji Damru Wall Decor
385. Shiv Ji Meditation Statue
386. Shiv Parivar Photo Frame
387. Ardhanarishwar Statue
388. Shiv Tandav Photo Frame
389. Rudrabhishek Copper Kalash Set
390. Shiv Panchakshari Mantra Book

21. KRISHNA JI, RADHA RANI & BAL GOPAL
391. Laddu Gopal Winter Dress
392. Laddu Gopal Summer Dress
393. Laddu Gopal Rainy Season Dress
394. Laddu Gopal Woollen Blanket
395. Laddu Gopal Bedding Set
396. Laddu Gopal Mosquito Net
397. Laddu Gopal Jhula
398. Brass Krishna Jhula
399. Decorative Krishna Swing
400. Radha Krishna Decorative Singhasan
401. Krishna Ji Silver Crown
402. Radha Rani Mukut
403. Krishna Ji Silver Bansuri
404. Decorative Mor Pankh Set
405. Krishna Ji Peacock Feather Fan
406. Laddu Gopal Feeding Bowl
407. Laddu Gopal Makhan Matki
408. Krishna Ji Charan Paduka
409. Radha Krishna Flower Jewellery
410. Krishna Janmashtami Decoration Kit

22. MATA RANI & DEVI SHRINGAR
411. Mata Rani Red Chunri Set
412. Mata Rani Green Chunri Set
413. Mata Rani Banarasi Chunri
414. Mata Rani Velvet Chunri
415. Mata Rani Decorative Chola
416. Maa Durga Crown
417. Maa Lakshmi Crown
418. Maa Saraswati Crown
419. Mata Rani Nose Ring
420. Mata Rani Jewellery Set
421. Mata Rani Decorative Bindi Set
422. Mata Rani Bangles Set
423. Mata Rani Flower Garland
424. Mata Rani Singhasan Cushion
425. Durga Ji Trishul
426. Durga Ji Lion Miniature
427. Navdurga Photo Frame Set
428. Mata Rani Shringar Box
429. Devi Pooja Decorative Backdrop
430. Mata Rani Chunri Prasad Pack

23. GANESH JI, HANUMAN JI & OTHER DEITIES
431. Eco-Friendly Ganesh Idol
432. Clay Ganesh Idol
433. Brass Dancing Ganesh
434. White Marble Ganesh
435. Ganesh Ji Decorative Crown
436. Ganesh Ji Modak Prasad Box
437. Ganesh Ji Mushak Statue
438. Ganesh Ji Ashtavinayak Photo Set
439. Panchmukhi Hanuman Statue
440. Hanuman Ji Gada
441. Hanuman Ji Sindoor Pooja Pack
442. Hanuman Ji Red Chola
443. Hanuman Ji Flag
444. Hanuman Ji Photo Frame
445. Ram Darbar Brass Statue
446. Vishnu Lakshmi Brass Statue
447. Garuda Statue
448. Surya Dev Copper Idol
449. Shani Dev Idol
450. Dattatreya Murti

24. VRAT, UPVAS & FESTIVAL SAMAGRI
451. Ekadashi Pooja Kit
452. Pradosh Vrat Pooja Kit
453. Somvar Vrat Kit
454. Mangalvar Vrat Kit
455. Shukravar Vrat Kit
456. Santoshi Mata Vrat Kit
457. Satyanarayan Katha Prasad Kit
458. Tulsi Vivah Pooja Kit
459. Dev Uthani Ekadashi Kit
460. Chhath Pooja Kit
461. Makar Sankranti Pooja Kit
462. Holika Dahan Pooja Kit
463. Akshaya Tritiya Pooja Kit
464. Guru Purnima Pooja Kit
465. Nag Panchami Pooja Kit
466. Raksha Bandhan Pooja Thali
467. Gauri Ganpati Pooja Kit
468. Pitru Paksha Tarpan Kit
469. Amavasya Pooja Kit
470. Purnima Pooja Kit

25. SACRED BEADS, STONES & SPIRITUAL ACCESSORIES
471. Gauri Shankar Rudraksha
472. Ganesha Rudraksha
473. Rudraksha Pendant
474. Rudraksha Bracelet with Silver Cap
475. Rudraksha Mala Storage Pouch
476. Tulsi Kanthi Mala
477. Double-Strand Tulsi Mala
478. Sphatik Shivling Pendant
479. Sphatik Shri Yantra
480. Sphatik Ganesh Idol
481. Sphatik Mala Box
482. Kamal Gatta Beads
483. Vaijayanti Bead Bracelet
484. Chandan Jaap Counter
485. Digital Mantra Counter
486. Wooden Jaap Counter
487. Mantra Locket
488. Om Pendant
489. Trishul Pendant
490. Spiritual Bead Storage Box

26. MANDIR DECORATION & POOJA SETUP
491. Marble Temple Pillar Decoration
492. Wooden Temple Pillar Set
493. Brass Temple Dome
494. Temple Bell with Wooden Handle
495. Decorative Brass Hanging Bells
496. Mandir LED Strip Lights
497. Temple Ceiling Hanging Decoration
498. Decorative Mandir Peacock
499. Mandir Flower Vase
500. Temple Rangoli Stencil
501. Pooja Rangoli Colours Set
502. Decorative Pooja Carpet
503. Mandir Floor Mat
504. Pooja Background Fabric
505. Temple Decorative Mirror
506. Brass Temple Diya Chain
507. Decorative Pooja Umbrella
508. God Idol Decorative Halo
509. Temple Prasad Tray
510. Mandir Entrance Toran Set

27. SPIRITUAL BOOKS, AUDIO & LEARNING
511. Upanishad Book Collection
512. Vedas Introduction Book Set
513. Brahma Sutra Book
514. Ashtavakra Gita
515. Yoga Vashishtha
516. Narad Bhakti Sutra
517. Patanjali Yoga Sutra
518. Aditya Hridayam Book
519. Vishnu Chalisa
520. Krishna Chalisa
521. Sai Chalisa
522. Shani Chalisa
523. Navgraha Stotra Book
524. Shiv Sahasranama Book
525. Ganesh Atharvashirsha Book
526. Devi Kavach Book
527. Mantra Audio Player
528. Digital Aarti Speaker
529. Sanskrit Shloka Learning Cards
530. Religious Story Book Set for Children

28. ADDITIONAL POOJA SAMAGRI & RITUAL ACCESSORIES
531. Pooja Akhand Jyot Glass Chimney
532. Brass Netra for Deity Idols
533. Deity Silver Mukut
534. Deity Silver Charan Ornament
535. Pooja Silver Kalash Cover
536. Pooja Brass Coconut Holder
537. Decorative Coconut Cover
538. Pooja Supari Decorative Holder
539. Paan Patta Silver Bowl
540. Sacred Thread Winding Holder
541. Pooja Sankhya Counting Beads
542. Pooja Ritual Wooden Board
543. Pooja Sankalp Copper Plate
544. Pooja Tarpan Spoon
545. Pitru Tarpan Copper Vessel
546. Pooja Chandan Grinding Stone
547. Brass Tilak Stamp
548. Swastik Tilak Stamp
549. Om Tilak Stamp
550. Pooja Samagri Travel Kit

29. MANDIR CONSTRUCTION & TEMPLE ESSENTIALS
551. Marble Temple Pillar Set
552. Brass Mandap Kalash Pillar
553. Brass Temple Kalash Top
554. Temple Dome Decoration
555. Temple Entrance Arch
556. Marble Temple Door Frame
557. Wooden Temple Door Frame
558. Brass Temple Door Bell
559. Temple Hanging Chain
560. Temple Deep Stambh
561. Brass Deep Stambh
562. Marble Deep Stambh
563. Temple Floor Tiles
564. Decorative Temple Wall Panels
565. Temple Carved Wooden Panels
566. Marble Pooja Platform
567. Granite Pooja Platform
568. Temple Pradakshina Bell
569. Temple Flag – Dhwaja
570. Temple Flag Pole
571. Decorative Temple Finial
572. Temple Ceiling Jhumar
573. Temple Brass Railing
574. Temple Wooden Railing
575. Marble Singhasan Platform
576. Temple Decorative Pillar Caps
577. Temple Wall Lighting
578. Temple Name Plate
579. Temple Donation Box
580. Temple Prasad Counter Tray

30. POOJA CLOTHING & TRADITIONAL TEXTILES
581. Cotton Pooja Dhoti
582. Silk Pooja Dhoti
583. Yellow Pooja Dhoti
584. White Pooja Dhoti
585. Pooja Angavastram
586. Pooja Uttariya
587. Pooja Kurta Set
588. Pooja Saree
589. Traditional Red Pooja Saree
590. Yellow Pooja Saree
591. Temple Dupatta
592. Pooja Shawl
593. Religious Printed Shawl
594. Pooja Asan Cotton Cover
595. Silk Pooja Aasan
596. Velvet Mandir Aasan
597. Deity Bedding Set
598. Deity Pillow Set
599. Deity Blanket
600. Deity Summer Bedsheet
601. Mandir Curtain Set
602. Embroidered Mandir Curtain
603. Pooja Chowki Fabric Cover
604. Pooja Thali Cloth Cover
605. Kalash Decorative Cloth
606. Pooja Red Mat
607. Pooja Yellow Mat
608. Religious Embroidered Handkerchief
609. Temple Flag Fabric
610. Deity Seasonal Vastra Collection

31. REGIONAL INDIAN POOJA SAMAGRI
611. Maharashtrian Haldi Kumkum Kit
612. Maharashtrian Pooja Sup
613. Maharashtrian Pooja Taat
614. Maharashtrian Tambya
615. Maharashtrian Panchpatra Set
616. Maharashtrian Mangalagaur Pooja Kit
617. Gujarati Garba Pooja Kit
618. Gujarati Mataji Chunri
619. Gujarati Toran
620. Bengali Durga Pooja Dhunuchi
621. Bengali Shankha Pola Set
622. Bengali Pooja Ghot
623. Bengali Dhaker Decorative Miniature
624. South Indian Brass Kuthu Vilakku
625. South Indian Panchapatram Set
626. South Indian Pooja Bell
627. South Indian Kolam Powder
628. South Indian Pooja Coconut Grater
629. Tamil Pooja Kuthu Vilakku Wick
630. Kerala Nilavilakku
631. Kerala Pooja Uruli
632. Karnataka Pooja Deepa
633. Andhra Pooja Kumkum Bharani
634. Telugu Pooja Kalash
635. Rajasthani Pooja Bajot
636. Rajasthani Bandhej Chunri
637. Punjabi Mata Ki Chowki Decoration
638. Himachali Temple Chunri
639. Odia Jagannath Pooja Kit
640. Jagannath Ji Decorative Patachitra

32. PREMIUM TEMPLE OFFERINGS & RELIGIOUS ARTICLES
641. Silver Pooja Bell
642. Silver Shankh
643. Silver Panchpatra
644. Silver Achmani
645. Silver Pooja Spoon Set
646. Silver Diya Pair
647. Silver Lotus Diya
648. Silver Kalash Set
649. Silver Pooja Coin Collection
650. Silver Charan Paduka Stand
651. Silver Pooja Chowki
652. Silver Prasad Bowl
653. Silver Aarti Stand
654. Silver Temple Ghanti
655. Silver Tulsi Pot
656. Brass Prasad Urli
657. Brass Temple Offering Bowl
658. Brass Flower Basket
659. Brass Pooja Coconut Stand
660. Brass Pooja Deep Tray
661. Brass Kamal Diya
662. Brass Peacock Incense Holder
663. Brass Elephant Pooja Decor
664. Brass Cow and Calf Pooja Statue
665. Brass Temple Miniature
666. Marble Prasad Bowl
667. Marble Pooja Plate
668. Marble Decorative Kalash
669. Wooden Prasad Box
670. Premium Pooja Gift Hamper

33. WEDDING, GRIHA PRAVESH & SPECIAL RITUAL SUPPLIES
671. Wedding Ganesh Pooja Kit
672. Vivah Pooja Samagri Kit
673. Kalash Sthapana Kit
674. Griha Pravesh Kalash Set
675. Navgraha Shanti Pooja Kit
676. Vastu Shanti Pooja Kit
677. Bhoomi Poojan Kit
678. Satyanarayan Mahapooja Kit
679. Rudra Pooja Kit
680. Maha Ganapati Havan Kit
681. Lakshmi Narayan Pooja Kit
682. Annaprashan Pooja Kit
683. Namkaran Pooja Kit
684. Mundan Pooja Kit
685. Upanayan Janeu Pooja Kit
686. Engagement Pooja Kit
687. Wedding Haldi Kumkum Kit
688. Wedding Akshat Pack
689. Wedding Mauli Roll
690. Wedding Pooja Supari Set
691. Wedding Coconut Decoration
692. Wedding Kalash Decoration
693. Wedding Pooja Thali
694. Griha Pravesh Toran
695. Griha Pravesh Footprint Stickers
696. Satyanarayan Katha Book Set
697. Pind Daan Pooja Kit
698. Tarpan Pooja Kit
699. Shraddh Pooja Samagri Kit
700. Complete Family Ritual Pooja Hamper
`;

const CATEGORY_META = {
  '01': { basePrice: 49, material: 'Natural Botanical', pool: ['kumkum-tilak.jpg', 'roli-powder.jpg', 'sindoor-red.jpg', 'sindoor-orange.jpg', 'haldi-turmeric.jpg', 'wild-turmeric-chandan.jpg', 'safed-chandan-powder.jpg', 'peela-chandan.jpg', 'lal-chandan-powder.jpg', 'ashtagandha-pooja.jpg', 'kesari-tilak.jpg', 'chandan-stone.jpg', 'akshat-rice.jpg', 'abir-blue.jpg', 'gulal-colors.jpg', 'pooja-ittar.jpg'] },
  '02': { basePrice: 129, material: 'Brass & Cotton', pool: ['brass-diya.jpg', 'brass-kuber-diya.jpg', 'brass-pancharti.jpg', 'brass-ekarti-diya.jpg', 'brass-niranjan-diya.jpg', 'mitti-diya.jpg', 'painted-diya.jpg', 'cow-ghee.jpg', 'panchdeepam-oil.jpg', 'sarson-oil-bottle.jpg', 'pooja-oils.jpg', 'camphor-tablets.jpg', 'incense-agarbatti.jpg', 'chandan-agarbatti.jpg', 'gulab-agarbatti.jpg', 'mogra-agarbatti.jpg', 'loban-agarbatti.jpg', 'dhoop-cones.jpg', 'sambrani-cups.jpg', 'sambrani-loban-cups.jpg'] },
  '03': { basePrice: 499, material: 'Brass & Copper', pool: ['brass-pooja-thali-full.jpg', 'brass-thali.jpg', 'copper-pooja-thali.jpg', 'steel-thali.jpg', 'brass-bhog-plate.jpg', 'panchpatra-achmani.jpg', 'copper-panchpatra.jpg', 'copper-kalash.jpg', 'brass-kalash.jpg', 'copper-surya-lota.jpg', 'brass-ghanti.jpg', 'brass-hanging-bell.jpg', 'shankh-conch.jpg', 'vamavarti-shankh.jpg', 'ganesh-shankh.jpg', 'brass-urli-vessel.jpg', 'brass-chandan-katori.jpg', 'brass-naivedya-katori.jpg', 'brass-panchamrit-cup.jpg', 'brass-kamandal.jpg', 'brass-tarpan-patra.jpg', 'brass-kalash-stand.jpg', 'brass-phool-daliya.jpg'] },
  '04': { basePrice: 1299, material: 'Teak Wood & Marble', pool: ['home-mandir.jpg', 'marble-home-mandir.jpg', 'wooden-floor-mandir.jpg', 'wooden-wall-mandir.jpg', 'wooden-chowki-bajot.jpg', 'brass-cladded-chowki.jpg', 'wooden-rehal.jpg', 'red-chowki-cloth.jpg', 'white-chowki-cloth.jpg', 'green-chowki-cloth.jpg', 'saffron-silk-cloth.jpg', 'velvet-pooja-aasan.jpg', 'kusha-aasan.jpg', 'door-toran.jpg', 'marigold-garland.jpg', 'tilak-stamps-coins.jpg', 'brass-hanging-bell.jpg', 'temple-donation-box.jpg'] },
  '05': { basePrice: 99, material: 'Organic Botanical', pool: ['flowers-tulsi-leaves.jpg', 'durva-grass.jpg', 'marigold-garland.jpg', 'jasmine-garland.jpg', 'chameli-jasmine.jpg', 'gulab-jal.jpg', 'kamal-gatta-mala.jpg', 'bamboo-flower-basket.jpg', 'brass-phool-daliya.jpg'] },
  '06': { basePrice: 119, material: 'Pure Sattvic', pool: ['panchmeva-prasad.jpg', 'mishri-sugar.jpg', 'shakkar-mishri-bowl.jpg', 'batasha-prasad.jpg', 'elaichi-dana-prasad.jpg', 'revdi-tilkut-prasad.jpg', 'makhana-bowl.jpg', 'dry-dates.jpg', 'almonds-badam.jpg', 'cashews-kaju.jpg', 'raisins-kishmish.jpg', 'dry-coconut-gola.jpg', 'khopra-coconut.jpg', 'supari-betel-nuts.jpg', 'cloves-laung.jpg', 'cardamom-elaichi.jpg', 'gud-jaggery.jpg', 'vrat-flours-salt.jpg', 'sabudana-bowls.jpg', 'kuttu-flour-bowl.jpg'] },
  '07': { basePrice: 89, material: 'Sacred Natural', pool: ['sacred-water-ittar.jpg', 'gomutra-bottle.jpg', 'kewra-jal-bottle.jpg', 'cotton-batti.jpg', 'lambi-batti-wick.jpg', 'raksha-sutra-thread.jpg', 'kaccha-soot-thread.jpg', 'janeu-thread.jpg', 'tilak-stamps-coins.jpg', 'gomti-chakra.jpg', 'peeli-kaudi.jpg', 'safed-kaudi-shells.jpg', 'kuber-yantra-kit.jpg', 'akshat-rice.jpg', 'supari-betel-nuts.jpg'] },
  '08': { basePrice: 1199, material: 'Marble & Brass', pool: ['marble-idols-yantra.jpg', 'shivling-shiva.jpg', 'ganesh-murti.jpg', 'krishna-murti.jpg', 'kaal-sarp-shivling.jpg', 'brass-garuda.jpg', 'tilak-stamps-coins.jpg', 'marble-home-mandir.jpg'] },
  '09': { basePrice: 249, material: 'Silk & Zari', pool: ['vivah-kit.jpg', 'mata-rani-chunri.jpg', 'red-chowki-cloth.jpg', 'white-chowki-cloth.jpg', 'saffron-silk-cloth.jpg', 'zari-cloth.jpg', 'blouse-piece-silk.jpg', 'dhoti-gamcha-set.jpg', 'suhag-pitari-bangles.jpg', 'navratri-kit.jpg', 'krishna-murti.jpg'] },
  '10': { basePrice: 699, material: 'Stone & Brass', pool: ['shivling-shiva.jpg', 'kaal-sarp-shivling.jpg', 'brass-urli-vessel.jpg', 'copper-kalash.jpg', 'copper-surya-lota.jpg', 'flowers-tulsi-leaves.jpg', 'rudraksha-mala.jpg', 'brass-ghanti.jpg', 'shiv-mahapuran-book.jpg', 'mahashivratri-kit.jpg'] },
  '11': { basePrice: 349, material: 'Sacred Beads', pool: ['rudraksha-mala.jpg', 'tulsi-jap-mala.jpg', 'tulsi-kanthi-mala.jpg', 'kamal-gatta-mala.jpg', 'lal-chandan-mala.jpg', 'vaijayanti-mala.jpg', 'hakik-mala.jpg', 'sphatik-mala.jpg', 'haldi-mala.jpg', 'rudraksha-bead.jpg', 'rudraksha-bracelet.jpg', 'gauri-shankar-rudraksha.jpg', 'digital-counter.jpg', 'gold-tally-counter.jpg', 'wooden-jap-counter.jpg', 'gomukhi-mala-bag.jpg', 'kusha-aasan.jpg'] },
  '12': { basePrice: 249, material: 'Copper & Herbs', pool: ['copper-havan-kund.jpg', 'brass-havan-kund.jpg', 'havan-samagri-herbal.jpg', 'havan-wood-samidha.jpg', 'havan-sruva-spoon.jpg', 'pranita-wooden-bowl.jpg', 'cow-dung-upla.jpg', 'cow-ghee.jpg', 'camphor-tablets.jpg', 'raw-guggal.jpg', 'raw-loban.jpg', 'jau-barley.jpg', 'black-sesame-til.jpg', 'safed-til-seeds.jpg', 'dry-coconut-gola.jpg', 'akshat-rice.jpg', 'navagraha-spices-kit.jpg'] },
  '13': { basePrice: 799, material: 'Complete Kit', pool: ['festival-pooja-kit.jpg', 'daily-pooja-kit-box.jpg', 'diwali-puja-kit.jpg', 'satyanarayan-kit.jpg', 'navratri-kit.jpg', 'vivah-kit.jpg', 'griha-pravesh-kit.jpg', 'karwa-chauth-kit.jpg', 'mahashivratri-kit.jpg', 'teej-pooja-kit.jpg', 'vat-savitri-kit.jpg', 'kuber-yantra-kit.jpg', 'ganesh-murti.jpg', 'krishna-murti.jpg', 'bhoomi-kalash-kit.jpg'] },
  '14': { basePrice: 199, material: 'Archival Print', pool: ['sacred-grantha.jpg', 'ramcharitmanas-book.jpg', 'sundarkand-book.jpg', 'hanuman-chalisa-book.jpg', 'shiv-mahapuran-book.jpg', 'durga-saptashati-book.jpg', 'vishnu-sahasranam-book.jpg', 'lalita-sahasranam-book.jpg', 'garuda-puran-book.jpg', 'aarti-sangrah-book.jpg', 'chalisa-sangrah-book.jpg', 'pooja-vidhi-book.jpg', 'satyanarayan-book.jpg', 'hindu-panchang-book.jpg', 'wooden-rehal.jpg'] },
  '15': { basePrice: 449, material: 'Brass & Copper', pool: ['tilak-stamps-coins.jpg', 'kuber-yantra-kit.jpg', 'marble-idols-yantra.jpg', 'brass-hanging-bell.jpg', 'brass-hanging-diya.jpg', 'shankh-conch.jpg', 'ganesh-shankh.jpg', 'brass-garuda.jpg', 'home-mandir.jpg'] },
  '16': { basePrice: 179, material: 'Brass & Wood', pool: ['pooja-organizer-box.jpg', 'brass-haldi-dibbi.jpg', 'brass-chandan-katori.jpg', 'pitambari-brassware.jpg', 'copper-cleaner-pots.jpg', 'brass-agarbatti-stand.jpg', 'wooden-ash-catcher.jpg', 'brass-dhuni.jpg', 'mitti-dhuni.jpg', 'kapoor-dani.jpg', 'bamboo-flower-basket.jpg', 'kusha-aasan.jpg'] },
  '17': { basePrice: 549, material: 'Brass & Silver-Plated', pool: ['brass-shankh-stand.jpg', 'brass-urli-vessel.jpg', 'shankh-conch.jpg', 'ganesh-shankh.jpg', 'tilak-stamps-coins.jpg', 'marble-idols-yantra.jpg', 'brass-diya.jpg', 'wooden-rehal.jpg', 'temple-donation-box.jpg', 'panchmeva-prasad.jpg'] },
  '18': { basePrice: 799, material: 'Brass & Copper', pool: ['panchpatra-achmani.jpg', 'copper-panchpatra.jpg', 'brass-achmani-spoon.jpg', 'copper-kalash.jpg', 'copper-surya-lota.jpg', 'brass-kalash.jpg', 'brass-kalash-stand.jpg', 'copper-pooja-thali.jpg', 'brass-pooja-thali-full.jpg', 'steel-thali.jpg', 'brass-bhog-plate.jpg', 'brass-thali.jpg', 'brass-pancharti.jpg', 'brass-ekarti-diya.jpg', 'brass-lotus-diya.jpg', 'brass-nilavilakku.jpg', 'brass-panchamrit-cup.jpg', 'brass-naivedya-katori.jpg', 'brass-tarpan-patra.jpg', 'brass-urli-vessel.jpg'] },
  '19': { basePrice: 149, material: 'Botanical & Brass', pool: ['cow-ghee.jpg', 'panchdeepam-oil.jpg', 'pooja-oils.jpg', 'mitti-diya.jpg', 'painted-diya.jpg', 'panchmukhi-diya.jpg', 'chaumukhi-diya.jpg', 'brass-niranjan-diya.jpg', 'lambi-batti-wick.jpg', 'phool-batti-wicks.jpg', 'kalava-batti-diya.jpg', 'smoke-dhoop-cones.jpg', 'dhoop-cones.jpg', 'geela-dhoop.jpg', 'chandan-agarbatti.jpg', 'gulab-agarbatti.jpg', 'loban-agarbatti.jpg', 'guggal-agarbatti.jpg', 'sambrani-cups.jpg', 'sambrani-loban-cups.jpg', 'pooja-ittar.jpg', 'brass-dhuni.jpg'] },
  '20': { basePrice: 899, material: 'Stone & Copper', pool: ['shivling-shiva.jpg', 'kaal-sarp-shivling.jpg', 'copper-kalash.jpg', 'copper-panchpatra.jpg', 'brass-urli-vessel.jpg', 'rudraksha-mala.jpg', 'shiv-mahapuran-book.jpg', 'mahashivratri-kit.jpg', 'brass-ghanti.jpg'] },
  '21': { basePrice: 399, material: 'Silk & Brass', pool: ['krishna-murti.jpg', 'vivah-kit.jpg', 'zari-cloth.jpg', 'blouse-piece-silk.jpg', 'saffron-silk-cloth.jpg', 'dhoti-gamcha-set.jpg', 'tilak-stamps-coins.jpg', 'brass-chandan-katori.jpg', 'brass-naivedya-katori.jpg'] },
  '22': { basePrice: 299, material: 'Velvet & Zari', pool: ['mata-rani-chunri.jpg', 'suhag-pitari-bangles.jpg', 'navratri-kit.jpg', 'red-chowki-cloth.jpg', 'green-chowki-cloth.jpg', 'blouse-piece-silk.jpg', 'zari-cloth.jpg', 'durga-saptashati-book.jpg', 'tilak-stamps-coins.jpg', 'gulab-jal.jpg'] },
  '23': { basePrice: 1099, material: 'Brass & Marble', pool: ['ganesh-murti.jpg', 'marble-idols-yantra.jpg', 'hanuman-chalisa-book.jpg', 'modak-prasad.jpg', 'sindoor-orange.jpg', 'kumkum-tilak.jpg', 'brass-ghanti.jpg', 'brass-garuda.jpg'] },
  '24': { basePrice: 599, material: 'Complete Kit', pool: ['satyanarayan-kit.jpg', 'ekadashi-katha-book.jpg', 'solah-somvar-book.jpg', 'santoshi-vrat-book.jpg', 'festival-pooja-kit.jpg', 'navratri-kit.jpg', 'diwali-puja-kit.jpg', 'chhath-pooja-kit.jpg', 'makar-sankranti-kit.jpg', 'holi-pooja-kit.jpg', 'pitru-tarpan-kit.jpg', 'bhoomi-kalash-kit.jpg', 'mundan-pooja-kit.jpg', 'panchmeva-prasad.jpg'] },
  '25': { basePrice: 449, material: 'Natural Crystal & Seed', pool: ['gauri-shankar-rudraksha.jpg', 'rudraksha-bead.jpg', 'rudraksha-bracelet.jpg', 'rudraksha-mala.jpg', 'tulsi-jap-mala.jpg', 'tulsi-kanthi-mala.jpg', 'sphatik-mala.jpg', 'kamal-gatta-mala.jpg', 'hakik-mala.jpg', 'vaijayanti-mala.jpg', 'gomukhi-mala-bag.jpg', 'digital-counter.jpg', 'gold-tally-counter.jpg', 'wooden-jap-counter.jpg', 'tilak-stamps-coins.jpg'] },
  '26': { basePrice: 699, material: 'Wood & Brass', pool: ['home-mandir.jpg', 'marble-home-mandir.jpg', 'wooden-floor-mandir.jpg', 'wooden-wall-mandir.jpg', 'door-toran.jpg', 'brass-hanging-bell.jpg', 'brass-hanging-diya.jpg', 'gulal-colors.jpg', 'marigold-garland.jpg', 'kusha-aasan.jpg', 'velvet-pooja-aasan.jpg', 'brass-bhog-plate.jpg'] },
  '27': { basePrice: 249, material: 'Print & Electronics', pool: ['sacred-grantha.jpg', 'ramcharitmanas-book.jpg', 'vishnu-sahasranam-book.jpg', 'lalita-sahasranam-book.jpg', 'durga-saptashati-book.jpg', 'brihaspati-vrat-book.jpg', 'hartalika-teej-book.jpg', 'karwa-chauth-book.jpg', 'shani-mahatmya-book.jpg', 'mantra-chanting-box.jpg', 'chanting-audio-bell.jpg', 'wooden-rehal.jpg'] },
  '28': { basePrice: 249, material: 'Brass & Stone', pool: ['chandan-stone.jpg', 'brass-ekarti-diya.jpg', 'brass-tarpan-patra.jpg', 'tilak-stamps-coins.jpg', 'panchpatra-achmani.jpg', 'brass-chandan-katori.jpg', 'cotton-batti.jpg', 'raksha-sutra-thread.jpg', 'daily-pooja-kit-box.jpg', 'mini-khalbatta.jpg'] },
  '29': { basePrice: 1899, material: 'Marble & Teak', pool: ['marble-home-mandir.jpg', 'wooden-floor-mandir.jpg', 'wooden-wall-mandir.jpg', 'home-mandir.jpg', 'marble-idols-yantra.jpg', 'brass-hanging-bell.jpg', 'brass-nilavilakku.jpg', 'brass-pancharti.jpg', 'brass-urli-vessel.jpg', 'temple-donation-box.jpg', 'door-toran.jpg'] },
  '30': { basePrice: 499, material: 'Cotton & Silk', pool: ['dhoti-gamcha-set.jpg', 'red-chowki-cloth.jpg', 'white-chowki-cloth.jpg', 'green-chowki-cloth.jpg', 'black-chowki-cloth.jpg', 'saffron-silk-cloth.jpg', 'zari-cloth.jpg', 'blouse-piece-silk.jpg', 'velvet-pooja-aasan.jpg', 'wool-pooja-aasan.jpg', 'jute-pooja-aasan.jpg', 'kusha-aasan.jpg', 'vivah-kit.jpg'] },
  '31': { basePrice: 599, material: 'Regional Craft', pool: ['brass-bhog-plate.jpg', 'brass-nilavilakku.jpg', 'brass-kamakshi-deepam.jpg', 'brass-dhuni.jpg', 'mitti-dhuni.jpg', 'bamboo-soop.jpg', 'bamboo-daura.jpg', 'mitti-kalash.jpg', 'mitti-kosi-set.jpg', 'wooden-chowki-bajot.jpg', 'haldi-turmeric.jpg', 'navratri-kit.jpg', 'panchpatra-achmani.jpg', 'vrat-flours-salt.jpg'] },
  '32': { basePrice: 2499, material: 'Silver & Brass', pool: ['steel-thali.jpg', 'silver-diya.jpg', 'brass-pooja-thali-full.jpg', 'brass-thali.jpg', 'brass-urli-vessel.jpg', 'brass-tortoise-diya.jpg', 'brass-nagada-gong.jpg', 'shankh-conch.jpg', 'panchpatra-achmani.jpg', 'brass-bhog-plate.jpg', 'brass-lotus-diya.jpg', 'brass-panchamrit-cup.jpg', 'marble-idols-yantra.jpg', 'diwali-puja-kit.jpg'] },
  '33': { basePrice: 1299, material: 'Complete Trunk', pool: ['vivah-kit.jpg', 'griha-pravesh-kit.jpg', 'bhoomi-kalash-kit.jpg', 'upanayan-pooja-kit.jpg', 'pitru-tarpan-kit.jpg', 'mundan-pooja-kit.jpg', 'satyanarayan-kit.jpg', 'diwali-puja-kit.jpg', 'navratri-kit.jpg', 'navagraha-spices-kit.jpg', 'festival-pooja-kit.jpg', 'kuber-yantra-kit.jpg', 'kanya-pujan-kit.jpg', 'door-toran.jpg'] },
};

function getCandidatePool(name, catCode) {
  const n = name.toLowerCase();
  if (/(kumkum|roli)/.test(n) && !/(box|dani|kit)/.test(n)) {
    return ['kumkum-tilak.jpg', 'roli-powder.jpg', 'sindoor-red.jpg', 'kesari-tilak.jpg'];
  }
  if (/sindoor/.test(n) && !/(box|dani|kit)/.test(n)) {
    return /orange/.test(n) ? ['sindoor-orange.jpg', 'sindoor-red.jpg', 'kumkum-tilak.jpg'] : ['sindoor-red.jpg', 'sindoor-orange.jpg', 'roli-powder.jpg'];
  }
  if (/(abir|gulal|rangoli)/.test(n)) return ['gulal-colors.jpg', 'abir-blue.jpg', 'kumkum-tilak.jpg'];
  if (/(haldi|turmeric)/.test(n) && !/(mala|kit|dani|box)/.test(n)) {
    return /whole/.test(n) ? ['haldi-ganth.jpg', 'wild-turmeric-chandan.jpg', 'haldi-turmeric.jpg'] : ['haldi-turmeric.jpg', 'haldi-ganth.jpg', 'wild-turmeric-chandan.jpg'];
  }
  if (/white chandan|safed chandan/.test(n) && !/mala/.test(n)) return ['safed-chandan-powder.jpg', 'chandan-stone.jpg'];
  if (/red chandan|lal chandan/.test(n) && !/mala/.test(n)) return ['lal-chandan-powder.jpg', 'chandan-stone.jpg'];
  if (/ashtagandha/.test(n)) return ['ashtagandha-pooja.jpg', 'peela-chandan.jpg', 'kesari-tilak.jpg'];
  if (/gopi chandan|bhasma|vibhuti/.test(n)) return ['peela-chandan.jpg', 'safed-chandan-powder.jpg', 'chandan-stone.jpg'];
  if (/(chandan|sandalwood|saffron|kesar)/.test(n) && !/(mala|agarbatti|dhoop|counter|dani|grinding)/.test(n)) {
    return ['kesari-tilak.jpg', 'chandan-stone.jpg', 'wild-turmeric-chandan.jpg', 'safed-chandan-powder.jpg'];
  }
  if (/(akshat|barley|jau|havan rice|navadhanya|kheel)/.test(n)) {
    return ['akshat-rice.jpg', 'jau-barley.jpg', 'vrat-flours-salt.jpg', 'sabudana-bowls.jpg'];
  }
  if (/(gangajal|narmada jal|sacred pooja water|water sprinkler|abhishek pot|abhishek vessel)/.test(n)) {
    return ['sacred-water-ittar.jpg', 'gomutra-bottle.jpg', 'kewra-jal-bottle.jpg', 'copper-kalash.jpg'];
  }
  if (/(ittar|fragrance oil|gulab|rose)/.test(n) && !/(dhoop|agarbatti|garland)/.test(n)) {
    return ['pooja-ittar.jpg', 'gulab-jal.jpg', 'kewra-jal-bottle.jpg', 'sacred-water-ittar.jpg'];
  }
  if (/(mauli|kalawa|sacred thread|raksha sutra|janeu|yagyopavit)/.test(n) && !/(holder)/.test(n)) {
    return ['raksha-sutra-thread.jpg', 'kaccha-soot-thread.jpg', 'janeu-thread.jpg', 'kala-dhaga-spool.jpg', 'kalava-batti-diya.jpg'];
  }
  if (/(batti|wick)/.test(n)) {
    return ['cotton-batti.jpg', 'lambi-batti-wick.jpg', 'phool-batti-wicks.jpg', 'kalava-batti-diya.jpg', 'ghee-batti-diya.jpg'];
  }
  if (/(ghee)/.test(n) && !/(diya|wicks)/.test(n)) return ['cow-ghee.jpg', 'ghee-batti-diya.jpg', 'panchdeepam-oil.jpg'];
  if (/(sesame oil|mustard oil|diya oil|panchdeep)/.test(n)) return ['panchdeepam-oil.jpg', 'sarson-oil-bottle.jpg', 'pooja-oils.jpg', 'coconut-oil-coconut.jpg'];
  if (/(coconut)/.test(n) && !/(holder|stand|cover|grater)/.test(n)) return ['khopra-coconut.jpg', 'dry-coconut-gola.jpg', 'coconut-oil-coconut.jpg'];
  if (/(camphor|kapoor)/.test(n) && !/(dani|aarti|holder|agarbatti)/.test(n)) return ['camphor-tablets.jpg', 'brass-kapoor-aarti.jpg'];
  if (/(kapoor dani|dhoop burner|dhoop dani|dhunuchi|aarti holder|agarbatti stand|ash catcher|matchbox)/.test(n)) {
    return ['kapoor-dani.jpg', 'brass-agarbatti-stand.jpg', 'wooden-ash-catcher.jpg', 'brass-dhuni.jpg', 'mitti-dhuni.jpg', 'long-matchbox.jpg', 'brass-kapoor-aarti.jpg'];
  }
  if (/(agarbatti|incense|dhoop|sambrani|loban|guggul)/.test(n) && !/(stand|burner|holder)/.test(n)) {
    if (/chandan|sandalwood/.test(n)) return ['chandan-agarbatti.jpg', 'incense-agarbatti.jpg', 'dhoop-cones.jpg'];
    if (/gulab|rose/.test(n)) return ['gulab-agarbatti.jpg', 'dhoop-cones.jpg', 'incense-agarbatti.jpg'];
    if (/mogra/.test(n)) return ['mogra-agarbatti.jpg', 'rajnigandha-agarbatti.jpg', 'lavender-agarbatti.jpg'];
    if (/kevda|kasturi|lavender|rajnigandha|kapoor|bamboo|panchgavya/.test(n)) {
      return ['kevda-agarbatti.jpg', 'kasturi-agarbatti.jpg', 'lavender-agarbatti.jpg', 'rajnigandha-agarbatti.jpg', 'kapoor-agarbatti.jpg', 'bamboo-less-incense.jpg', 'panchgavya-agarbatti.jpg'];
    }
    if (/cone/.test(n)) return ['smoke-dhoop-cones.jpg', 'dhoop-cones.jpg', 'dry-dhoop-sticks.jpg'];
    if (/sambrani|cup/.test(n)) return ['sambrani-loban-cups.jpg', 'sambrani-cups.jpg', 'geela-dhoop.jpg'];
    return ['incense-agarbatti.jpg', 'loban-agarbatti.jpg', 'guggal-agarbatti.jpg', 'dhoop-cones.jpg', 'dry-dhoop-sticks.jpg', 'geela-dhoop.jpg', 'sambrani-cups.jpg', 'raw-loban.jpg', 'raw-guggal.jpg'];
  }
  if (/(diya|deep|vilakku|nilavilakku|deepak|jyot|chimney|deepa)/.test(n) && !/(thali|plate|chain|oil|wicks)/.test(n)) {
    if (/(mitti|terracotta)/.test(n)) return ['mitti-diya.jpg', 'painted-diya.jpg', 'panchmukhi-diya.jpg', 'chaumukhi-diya.jpg', 'mitti-kunda-bowl.jpg'];
    if (/(silver)/.test(n)) return ['silver-diya.jpg', 'brass-lotus-diya.jpg', 'brass-diya.jpg'];
    return ['brass-diya.jpg', 'brass-kuber-diya.jpg', 'brass-pancharti.jpg', 'brass-ekarti-diya.jpg', 'brass-niranjan-diya.jpg', 'brass-nilavilakku.jpg', 'brass-kamakshi-deepam.jpg', 'brass-tortoise-diya.jpg', 'brass-lotus-diya.jpg', 'brass-hanging-diya.jpg', 'wax-free-diya-jar.jpg'];
  }
  if (/(panchpatra|panchapatram|achmani|uddharini|spoon|sruva|tarpan)/.test(n) && !/kit/.test(n)) {
    return ['panchpatra-achmani.jpg', 'copper-panchpatra.jpg', 'brass-achmani-spoon.jpg', 'havan-sruva-spoon.jpg', 'brass-tarpan-patra.jpg', 'brass-panchamrit-cup.jpg'];
  }
  if (/(ghanti|bell|damru|nagada)/.test(n) && !/(audio|speaker)/.test(n)) {
    return ['brass-ghanti.jpg', 'brass-hanging-bell.jpg', 'brass-nagada-gong.jpg'];
  }
  if (/(shankh)/.test(n) && !/(stand|pola)/.test(n)) {
    return ['shankh-conch.jpg', 'vamavarti-shankh.jpg', 'ganesh-shankh.jpg'];
  }
  if (/(kalash|lota|ghot|tambya|jal patra|arghya|kamandal|karwa)/.test(n) && !/(kit|cover|cloth|stand|decoration|top|chhalni)/.test(n)) {
    if (/mitti/.test(n)) return ['mitti-kalash.jpg', 'karwa-chauth-karwa.jpg', 'mitti-kosi-set.jpg'];
    if (/copper/.test(n)) return ['copper-kalash.jpg', 'copper-surya-lota.jpg', 'brass-kalash.jpg'];
    return ['brass-kalash.jpg', 'copper-kalash.jpg', 'copper-surya-lota.jpg', 'brass-kamandal.jpg', 'karwa-chauth-karwa.jpg', 'brass-urli-vessel.jpg'];
  }
  if (/(thali|plate|taat|tray|bhog|prasad bowl|katori|urli|uruli|dibbi|dani|container|chhalni|soop|daura)/.test(n) && !/(bag|cover|stand|cloth|holder)/.test(n)) {
    if (/copper/.test(n)) return ['copper-pooja-thali.jpg', 'copper-panchpatra.jpg', 'steel-thali.jpg'];
    if (/bamboo|soop|daura/.test(n)) return ['bamboo-soop.jpg', 'bamboo-daura.jpg', 'bamboo-flower-basket.jpg'];
    return ['brass-pooja-thali-full.jpg', 'brass-thali.jpg', 'steel-thali.jpg', 'brass-bhog-plate.jpg', 'brass-chandan-katori.jpg', 'brass-naivedya-katori.jpg', 'brass-haldi-dibbi.jpg', 'brass-urli-vessel.jpg', 'karwa-chauth-chhalni.jpg'];
  }
  if (/(counter|counting beads)/.test(n)) return ['digital-counter.jpg', 'gold-tally-counter.jpg', 'wooden-jap-counter.jpg'];
  if (/(audio|speaker|chanting|bell machine)/.test(n)) return ['mantra-chanting-box.jpg', 'chanting-audio-bell.jpg'];
  if (/(cleaning|cleaner|brush|pitambari)/.test(n)) return ['pitambari-brassware.jpg', 'copper-cleaner-pots.jpg'];
  if (/(rudraksha|tulsi mala|kanthi|sphatik|kamal gatta|vaijayanti|mala|bracelet|beads|pendant|locket|bangles|shringi)/.test(n) && !/(garland|bag|box|pouch|crown|seeds)/.test(n)) {
    return ['rudraksha-mala.jpg', 'tulsi-jap-mala.jpg', 'tulsi-kanthi-mala.jpg', 'kamal-gatta-mala.jpg', 'lal-chandan-mala.jpg', 'vaijayanti-mala.jpg', 'hakik-mala.jpg', 'sphatik-mala.jpg', 'haldi-mala.jpg', 'rudraksha-bead.jpg', 'rudraksha-bracelet.jpg', 'gauri-shankar-rudraksha.jpg', 'copper-kada.jpg', 'panchdhatu-kada.jpg'];
  }
  if (/(durva|grass)/.test(n)) return ['durva-grass.jpg', 'kusha-aasan.jpg', 'flowers-tulsi-leaves.jpg'];
  if (/(flower|marigold|jasmine|hibiscus|lotus|bel patra|tulsi leaves|mango leaves|ashoka|banana|garland|toran|basket|pankha|alta)/.test(n) && !/(pot|vase)/.test(n)) {
    return ['flowers-tulsi-leaves.jpg', 'marigold-garland.jpg', 'jasmine-garland.jpg', 'chameli-jasmine.jpg', 'door-toran.jpg', 'bamboo-flower-basket.jpg', 'brass-phool-daliya.jpg', 'vat-savitri-pankha.jpg', 'alta-bottle.jpg'];
  }
  if (/(mishri|batasha|kheel|panchmeva|makhana|dates|almonds|cashew|raisins|supari|cloves|cardamom|jaggery|sugar|panchamrit|modak|sabudana|kuttu|namak|revdi|elaichi)/.test(n) && !/(box|kit|holder)/.test(n)) {
    return ['panchmeva-prasad.jpg', 'mishri-sugar.jpg', 'shakkar-mishri-bowl.jpg', 'batasha-prasad.jpg', 'elaichi-dana-prasad.jpg', 'revdi-tilkut-prasad.jpg', 'makhana-bowl.jpg', 'almonds-badam.jpg', 'cashews-kaju.jpg', 'raisins-kishmish.jpg', 'dry-dates.jpg', 'supari-betel-nuts.jpg', 'cloves-laung.jpg', 'cardamom-elaichi.jpg', 'gud-jaggery.jpg', 'modak-prasad.jpg', 'sabudana-bowls.jpg', 'kuttu-flour-bowl.jpg', 'sendha-namak-crystals.jpg', 'vrat-flours-salt.jpg'];
  }
  if (/(havan|samidha|herbs|gomay|sesame|til|ashwagandha|mulethi|dalchini|jaiphal|pepper|ajwain|amla|kokila|bala|tagar)/.test(n) && !/kit/.test(n)) {
    return ['copper-havan-kund.jpg', 'brass-havan-kund.jpg', 'havan-samagri-herbal.jpg', 'havan-wood-samidha.jpg', 'havan-sruva-spoon.jpg', 'pranita-wooden-bowl.jpg', 'cow-dung-upla.jpg', 'black-sesame-til.jpg', 'safed-til-seeds.jpg', 'kamal-gatta-seeds.jpg', 'ashwagandha-herbs.jpg', 'mulethi-root.jpg', 'dalchini-cinnamon.jpg', 'jaiphal-nutmeg.jpg', 'black-pepper-kali.jpg', 'ajwain-seeds.jpg', 'amla-dried.jpg', 'sugandh-bala-roots.jpg', 'sugandh-kokila-berries.jpg', 'tagar-roots.jpg', 'navagraha-spices-kit.jpg', 'raw-guggal.jpg'];
  }
  if (/(book|gita|ramcharitmanas|ramayana|puran|saptashati|chalisa|sahasranama|sundarkand|sangrah|katha|panchang|upanishad|vedas|sutra|vashishtha|hridayam|stotra|atharvashirsha|kavach|cards|calendar|kanakadhara)/.test(n)) {
    return ['sacred-grantha.jpg', 'ramcharitmanas-book.jpg', 'sundarkand-book.jpg', 'hanuman-chalisa-book.jpg', 'shiv-mahapuran-book.jpg', 'durga-saptashati-book.jpg', 'vishnu-sahasranam-book.jpg', 'lalita-sahasranam-book.jpg', 'garuda-puran-book.jpg', 'aarti-sangrah-book.jpg', 'brihaspati-vrat-book.jpg', 'chalisa-sangrah-book.jpg', 'ekadashi-katha-book.jpg', 'hartalika-teej-book.jpg', 'hindu-panchang-book.jpg', 'karwa-chauth-book.jpg', 'pooja-vidhi-book.jpg', 'santoshi-vrat-book.jpg', 'satyanarayan-book.jpg', 'shani-mahatmya-book.jpg', 'solah-somvar-book.jpg', 'wooden-rehal.jpg'];
  }
  if (/(shivling|rudra|trishul|nandi|ardhanarishwar|laddu gopal|bal gopal|krishna|radha)/.test(n) && !/(dress|poshak|dhoti|pitambar|jhula|swing|vastra|lehenga|kit|frame)/.test(n)) {
    return ['shivling-shiva.jpg', 'kaal-sarp-shivling.jpg', 'krishna-murti.jpg', 'marble-idols-yantra.jpg'];
  }
  if (/(ganesh|hanuman|durga|lakshmi|saraswati|parvati|kali|vishnu|ram|surya|shani|dattatreya|shaligram|garuda|kamdhenu|kalpavriksha|murti|idol|statue)/.test(n) && !/(kit|frame|crown|vastra|chola|flag)/.test(n)) {
    return ['ganesh-murti.jpg', 'marble-idols-yantra.jpg', 'krishna-murti.jpg', 'shivling-shiva.jpg', 'brass-garuda.jpg'];
  }
  if (/(dhoti|saree|poshak|dress|lehenga|pitambar|chunri|vastra|chola|angavastram|uttariya|kurta|dupatta|shawl|aasan|cover|curtain|mat|bedding|pillow|blanket|bedsheet|handkerchief|flag|backdrop|pitari)/.test(n)) {
    return ['mata-rani-chunri.jpg', 'dhoti-gamcha-set.jpg', 'red-chowki-cloth.jpg', 'white-chowki-cloth.jpg', 'green-chowki-cloth.jpg', 'black-chowki-cloth.jpg', 'saffron-silk-cloth.jpg', 'zari-cloth.jpg', 'blouse-piece-silk.jpg', 'wool-pooja-aasan.jpg', 'velvet-pooja-aasan.jpg', 'jute-pooja-aasan.jpg', 'kusha-aasan.jpg', 'gomukhi-mala-bag.jpg', 'suhag-pitari-bangles.jpg', 'vivah-kit.jpg'];
  }
  if (/(kit|hamper)/.test(n)) {
    return ['festival-pooja-kit.jpg', 'daily-pooja-kit-box.jpg', 'diwali-puja-kit.jpg', 'satyanarayan-kit.jpg', 'navratri-kit.jpg', 'vivah-kit.jpg', 'griha-pravesh-kit.jpg', 'chhath-pooja-kit.jpg', 'govardhan-pooja-kit.jpg', 'holi-pooja-kit.jpg', 'karwa-chauth-kit.jpg', 'kanya-pujan-kit.jpg', 'mahashivratri-kit.jpg', 'makar-sankranti-kit.jpg', 'office-pooja-kit.jpg', 'pitru-tarpan-kit.jpg', 'teej-pooja-kit.jpg', 'upanayan-pooja-kit.jpg', 'vahan-pooja-kit.jpg', 'vat-savitri-kit.jpg', 'kuber-yantra-kit.jpg', 'mundan-pooja-kit.jpg', 'bhoomi-kalash-kit.jpg', 'navagraha-spices-kit.jpg'];
  }
  if (/(mandir|temple|chowki|bajot|singhasan|jhula|swing|pillar|arch|dome|frame|lighting|led|wall hanging|mirror|umbrella|halo|tiles|panels|platform|railing|name plate|donation box|stand|organizer|organiser|box|urn|khalbatta)/.test(n)) {
    return ['home-mandir.jpg', 'marble-home-mandir.jpg', 'wooden-floor-mandir.jpg', 'wooden-wall-mandir.jpg', 'wooden-chowki-bajot.jpg', 'brass-cladded-chowki.jpg', 'wooden-rehal.jpg', 'pooja-organizer-box.jpg', 'temple-donation-box.jpg', 'brass-kalash-stand.jpg', 'brass-shankh-stand.jpg', 'nirmalya-urn.jpg', 'mini-khalbatta.jpg', 'marble-idols-yantra.jpg', 'brass-hanging-bell.jpg', 'brass-nilavilakku.jpg'];
  }
  if (/(yantra|coin|stamp|kaudi|cowrie|gomti|navratna|charan paduka|mukut|crown|jewellery|haar|bansuri|payal|bajuband|netra|symbol|naal|ring)/.test(n)) {
    return ['tilak-stamps-coins.jpg', 'kuber-yantra-kit.jpg', 'gomti-chakra.jpg', 'peeli-kaudi.jpg', 'safed-kaudi-shells.jpg', 'shani-naal.jpg', 'panchdhatu-kada.jpg'];
  }

  return CATEGORY_META[catCode]?.pool || ['festival-pooja-kit.jpg', 'brass-diya.jpg', 'brass-thali.jpg'];
}

function estimatePricing(name, catCode, id) {
  const n = name.toLowerCase();
  const base = CATEGORY_META[catCode]?.basePrice || 199;
  let mrp = base + ((id * 37) % Math.max(40, Math.round(base * 0.45)));

  if (/(silver|marble home mandir|granite|marble deep stambh|marble singhasan|marble temple door|wooden home mandir|complete family ritual|premium pooja gift hamper)/.test(n)) {
    mrp = 3499 + ((id * 419) % 11000);
  } else if (/(brass temple|portable pooja mandir|marble .* murti|brass .* statue|ram darbar|vishnu lakshmi|brass krishna jhula|rudrabhishek|griha pravesh|vivah pooja|maha ganapati havan|havan kund|mandap kalash)/.test(n)) {
    mrp = 1499 + ((id * 271) % 3800);
  } else if (/(kit|hamper|set|chowki|bajot|singhasan|saree|kurta|dhoti|brass|copper|shivling|murti|yantra|idol|jhula)/.test(n)) {
    mrp = Math.max(mrp, 499 + ((id * 113) % 1400));
  } else if (/(sticker|wick|batti|matchbox|cotton|thread|mauli|janeu|kumkum|haldi|roli|sindoor|akshat|batasha|mishri|card|book|chalisa|stotram)/.test(n)) {
    mrp = Math.min(mrp, 49 + ((id * 29) % 210));
  }

  mrp = Math.max(39, Math.round(mrp / 10) * 10 - 1);
  const discountPct = 14 + ((id * 3) % 19);
  const priceInr = Math.max(25, Math.round((mrp * (100 - discountPct)) / 100));
  const actualDiscountPct = Math.round(((mrp - priceInr) / mrp) * 100);
  return { priceInr, mrp, discountPct: actualDiscountPct };
}

function pickUnit(name) {
  const n = name.toLowerCase();
  if (/(powder|kumkum|roli|sindoor|haldi|chandan|akshat|abir|gulal|vibhuti|bhasma|guggul|loban|camphor|kapoor|mishri|batasha|kheel|panchmeva|makhana|dates|almonds|cashew|raisins|sugar|sesame|barley|rice|samagri|herbs)/.test(n) && !/(box|dani|kit|stick|cup|cake|cone)/.test(n)) {
    return '100 g Pack';
  }
  if (/(oil|ghee|gangajal|narmada jal|water bottle|ittar|paste)/.test(n)) return '200 ml Bottle';
  if (/(agarbatti|dhoop|sticks|cones|cups|wicks|batti|stickers|cards)/.test(n)) return '1 Pack (50 Units)';
  if (/(book|gita|puran|ramayana|ramcharitmanas|chalisa|saptashati|sahasranama|sundarkand|sangrah|katha|panchang|calendar|upanishad|vedas|sutra|vashishtha|hridayam|stotra|stotram|atharvashirsha|kavach)/.test(n)) return '1 Hardbound Book';
  if (/(kit|hamper)/.test(n)) return '1 Complete Kit';
  if (/(set|pair|collection|coins|seeds|stones|beads)/.test(n)) return '1 Complete Set';
  return '1 Piece';
}

function buildUniqueCatalog() {
  const assetFiles = new Set(
    fs.readdirSync(path.join(ROOT, 'public/images/devkalash')).filter((f) => /\.(jpg|jpeg|png|webp)$/i.test(f))
  );

  const lines = MASTER_TEXT.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const categories = [];
  const rawProducts = [];
  const usedSlugs = new Set();
  let currentCat = null;

  for (const line of lines) {
    const catMatch = line.match(/^(\d{2})\.\s+([A-Z0-9\s,&–-]+)$/);
    if (catMatch && Number(catMatch[1]) === categories.length + 1) {
      const code = catMatch[1];
      const name = catMatch[2].trim();
      const slug = `${code}-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}`;
      currentCat = { code, slug, name };
      categories.push(currentCat);
      continue;
    }

    const prodMatch = line.match(/^(\d+)\.\s+(.+)$/);
    if (prodMatch && currentCat) {
      const id = Number(prodMatch[1]);
      const name = prodMatch[2].trim();
      const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      if (usedSlugs.has(slug)) {
        throw new Error(`Duplicate slug generated for #${id} "${name}": ${slug}`);
      }
      usedSlugs.add(slug);

      rawProducts.push({
        id,
        slug,
        sku: `DK-${currentCat.code}-${String(id).padStart(3, '0')}`,
        categoryCode: currentCat.code,
        categorySlug: currentCat.slug,
        categoryName: currentCat.name,
        name,
        ...estimatePricing(name, currentCat.code, id),
        unit: pickUnit(name),
        material: CATEGORY_META[currentCat.code].material,
        rating: Number((4.6 + ((id % 5) * 0.1)).toFixed(1)),
        reviewCount: 18 + ((id * 13) % 180),
        inStock: true,
        pool: getCandidatePool(name, currentCat.code).filter((f) => assetFiles.has(f)),
      });
    }
  }

  // Strict ROW-LOCKED ZERO-REPEAT asset assignment:
  // Enforces MAX_PER_IMAGE = 3 globally AND zero adjacent/same-row duplicates (window=12) across id order, category order, and featured+bestseller sort.
  const MAX_PER_IMAGE = 3;
  const BESTSELLER_IDS = new Set([1, 4, 26, 32, 36, 41, 46, 51, 121, 144, 181, 202, 222, 242, 261, 281]);
  const allAssets = [...assetFiles].filter((f) => f !== 'sacred-placeholder.jpg');
  const lastCatImgs = new Map();
  const recentGlobal = [];
  const recentByTier = new Map([[0, []], [1, []], [2, []]]);
  const usageCounts = new Map();

  const pickBest = (candidates, item, idx, tier, allowAdjacentFallback = false) => {
    const recentCat = lastCatImgs.get(item.categoryCode) || [];
    const recentTier = recentByTier.get(tier) || [];
    const underCap = candidates.filter((img) => (usageCounts.get(img) || 0) < MAX_PER_IMAGE);
    if (underCap.length === 0) return null;

    // Sort strictly by lowest usage first so items spread evenly across all assets instead of clustering,
    // breaking ties deterministically by product index so earlier categories don't drain alphabetical assets
    const sorted = [...underCap].sort((a, b) => {
      const diff = (usageCounts.get(a) || 0) - (usageCounts.get(b) || 0);
      if (diff !== 0) return diff;
      const ha = (a.charCodeAt(0) * 31 + a.length + idx * 7) % 97;
      const hb = (b.charCodeAt(0) * 31 + b.length + idx * 7) % 97;
      return ha - hb;
    });

    const noWideWindowDup = sorted.find(
      (img) =>
        !recentGlobal.slice(-12).includes(img) &&
        !recentCat.slice(-12).includes(img) &&
        !recentTier.slice(-12).includes(img)
    );
    if (noWideWindowDup) return noWideWindowDup;

    const noRowDup = sorted.find(
      (img) =>
        !recentGlobal.slice(-4).includes(img) &&
        !recentCat.slice(-4).includes(img) &&
        !recentTier.slice(-4).includes(img)
    );
    if (noRowDup) return noRowDup;

    const noAdjDup =
      allowAdjacentFallback &&
      sorted.find(
        (img) =>
          !recentGlobal.slice(-4).includes(img) &&
          !recentCat.slice(-4).includes(img) &&
          !recentTier.slice(-4).includes(img)
      );
    if (noAdjDup) return noAdjDup;

    return allowAdjacentFallback ? sorted.find((img) => !recentGlobal.slice(-3).includes(img)) || sorted[0] : null;
  };

  const products = rawProducts.map((item, idx) => {
    const catPool = CATEGORY_META[item.categoryCode]?.pool.filter((f) => assetFiles.has(f)) || [];
    const isFeatured = idx % 18 === 0 || item.id <= 12;
    const isBestseller = idx % 11 === 0 || BESTSELLER_IDS.has(item.id);
    const tier = isFeatured ? 0 : isBestseller ? 1 : 2;

    // Tiered preference: exact item pool -> category pool -> rest of curated sacred assets
    const chosen =
      pickBest(item.pool, item, idx, tier, false) ||
      pickBest(catPool, item, idx, tier, false) ||
      pickBest(allAssets, item, idx, tier, true);

    if (!chosen) {
      throw new Error(`Exhausted <=${MAX_PER_IMAGE} asset cap at product #${item.id} (${item.name})`);
    }

    usageCounts.set(chosen, (usageCounts.get(chosen) || 0) + 1);
    recentGlobal.push(chosen);
    const recentCat = lastCatImgs.get(item.categoryCode) || [];
    recentCat.push(chosen);
    lastCatImgs.set(item.categoryCode, recentCat);
    recentByTier.get(tier).push(chosen);

    const { pool, ...clean } = item;
    return { ...clean, image: `/images/devkalash/${chosen}` };
  });

  // Strict Assertions
  if (categories.length !== 33) throw new Error(`Expected 33 categories, got ${categories.length}`);
  if (products.length !== 700) throw new Error(`Expected 700 products, got ${products.length}`);
  const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const uniqueNames = new Set(products.map((p) => norm(p.name)));
  if (uniqueNames.size !== 700) throw new Error(`Expected 700 unique normalized product names, got ${uniqueNames.size}`);

  const overCap = [...usageCounts.entries()].filter(([, count]) => count > MAX_PER_IMAGE);
  if (overCap.length > 0) {
    throw new Error(`Image cluster > ${MAX_PER_IMAGE} found: ${JSON.stringify(overCap)}`);
  }

  // Check zero adjacent AND same-row (3-col & 4-col) duplicates globally, in featured order, and per category
  const assertNoRowDuplicates = (list, label) => {
    for (let i = 1; i < list.length; i++) {
      if (list[i].image === list[i - 1].image) {
        throw new Error(`Adjacent duplicate (${label}) at #${list[i - 1].id} and #${list[i].id}: ${list[i].image}`);
      }
    }
    for (const cols of [3, 4]) {
      for (let start = 0; start < list.length; start += cols) {
        const rowImgs = new Set();
        for (const item of list.slice(start, start + cols)) {
          if (rowImgs.has(item.image)) {
            throw new Error(`Same ${cols}-col row duplicate (${label}) around #${item.id}: ${item.image}`);
          }
          rowImgs.add(item.image);
        }
      }
    }
  };

  assertNoRowDuplicates(products, 'global id ASC');
  const featuredOrder = [...products].sort((a, b) => {
    const aIdx = a.id - 1;
    const bIdx = b.id - 1;
    const af = aIdx % 18 === 0 || a.id <= 12 ? 1 : 0;
    const bf = bIdx % 18 === 0 || b.id <= 12 ? 1 : 0;
    if (af !== bf) return bf - af;
    const ab = aIdx % 11 === 0 || BESTSELLER_IDS.has(a.id) ? 1 : 0;
    const bb = bIdx % 11 === 0 || BESTSELLER_IDS.has(b.id) ? 1 : 0;
    if (ab !== bb) return bb - ab;
    return a.id - b.id;
  });
  assertNoRowDuplicates(featuredOrder, 'featured+bestseller');
  for (const cat of categories) {
    assertNoRowDuplicates(products.filter((p) => p.categoryCode === cat.code), `category ${cat.code}`);
  }

  return { categories, products };
}

const { categories, products } = buildUniqueCatalog();
const outPath = path.join(ROOT, 'data/devkalash-700.json');
fs.writeFileSync(
  outPath,
  JSON.stringify(
    {
      brand: 'DevKalash',
      totalCategories: categories.length,
      totalProducts: products.length,
      categories,
      products,
    },
    null,
    2
  )
);

console.log(`Built ${outPath}: ${categories.length} categories, ${products.length} unique products (${new Set(products.map((p) => p.image)).size} distinct assets used, 0 adjacent duplicates).`);
