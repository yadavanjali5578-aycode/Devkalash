import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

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
271. Shiv Chalisa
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
552. Wooden Temple Pillar Set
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
  '01': { tagline: 'Pure Kumkum, Chandan, Roli, Akshat & Bhasma', asset: 'kumkum-tilak.jpg', basePrice: 49, material: 'Natural Botanical' },
  '02': { tagline: 'Cotton Battis, Brass Diyas, Cow Ghee & Agarbatti', asset: 'brass-diya.jpg', basePrice: 129, material: 'Brass & Cotton' },
  '03': { tagline: 'Brass, Copper & Silver Thalis, Kalash & Bells', asset: 'brass-thali.jpg', basePrice: 499, material: 'Brass' },
  '04': { tagline: 'Wooden & Marble Home Mandirs, Chowkis & Torans', asset: 'home-mandir.jpg', basePrice: 1299, material: 'Teak Wood & Marble' },
  '05': { tagline: 'Garlands, Bel Patra, Tulsi, Durva & Sacred Leaves', asset: 'flowers-tulsi-leaves.jpg', basePrice: 99, material: 'Organic Botanical' },
  '06': { tagline: 'Mishri, Batasha, Panchmeva, Dry Fruits & Bhog', asset: 'panchmeva-prasad.jpg', basePrice: 119, material: 'Pure Sattvic' },
  '07': { tagline: 'Gangajal, Mauli, Janeu, Coins & Sankalp Samagri', asset: 'sacred-water-ittar.jpg', basePrice: 89, material: 'Sacred Natural' },
  '08': { tagline: 'Handcrafted Marble, Brass & Ashtadhatu Deity Murtis', asset: 'marble-idols-yantra.jpg', basePrice: 1199, material: 'Marble & Brass' },
  '09': { tagline: 'Poshaks, Chunris, Mukuts, Bansuri & Shringar Sets', asset: 'vivah-kit.jpg', basePrice: 249, material: 'Silk & Zari' },
  '10': { tagline: 'Narmadeshwar Shivlings, Jaladhari, Trishul & Kits', asset: 'shivling-shiva.jpg', basePrice: 699, material: 'Stone & Brass' },
  '11': { tagline: 'Rudraksha, Tulsi, Sphatik Malas & Jaap Counters', asset: 'rudraksha-mala.jpg', basePrice: 349, material: 'Sacred Beads' },
  '12': { tagline: 'Havan Kunds, Samidha Wood, Guggul, Loban & Herbs', asset: 'copper-havan-kund.jpg', basePrice: 249, material: 'Copper & Herbs' },
  '13': { tagline: 'All-In-One Festival, Vrat & Griha Pravesh Kits', asset: 'festival-pooja-kit.jpg', basePrice: 799, material: 'Complete Kit' },
  '14': { tagline: 'Gita, Ramcharitmanas, Puranas, Chalisas & Panchang', asset: 'sacred-grantha.jpg', basePrice: 199, material: 'Archival Print' },
  '15': { tagline: 'Energised Yantras, Om, Swastik & Temple Wall Decor', asset: 'tilak-stamps-coins.jpg', basePrice: 449, material: 'Brass & Copper' },
  '16': { tagline: 'Samagri Boxes, Danis, Pitambari & Pooja Care', asset: 'haldi-turmeric.jpg', basePrice: 179, material: 'Brass & Wood' },
  '17': { tagline: 'Shankh Stands, Charan Paduka & Sacred Statues', asset: 'brass-urli-vessel.jpg', basePrice: 549, material: 'Brass & Silver-Plated' },
  '18': { tagline: 'Heavy-Gauge Silver, Brass & Copper Temple Vessels', asset: 'panchpatra-achmani.jpg', basePrice: 799, material: 'Brass & Copper' },
  '19': { tagline: 'Akhand Battis, Panchdeep Oil, Dhoop Cones & Loban', asset: 'incense-agarbatti.jpg', basePrice: 149, material: 'Botanical & Brass' },
  '20': { tagline: 'Crystal & Black Stone Shivlings, Jalhari & Frames', asset: 'shivling-shiva.jpg', basePrice: 899, material: 'Stone & Copper' },
  '21': { tagline: 'Laddu Gopal Dresses, Brass Jhulas & Mor Pankh Sets', asset: 'shivling-shiva.jpg', basePrice: 399, material: 'Silk & Brass' },
  '22': { tagline: 'Banarasi Chunris, Cholas, Crowns & Shringar Boxes', asset: 'navratri-kit.jpg', basePrice: 299, material: 'Velvet & Zari' },
  '23': { tagline: 'Eco Ganesh, Ram Darbar, Hanuman & Navgraha Idols', asset: 'marble-idols-yantra.jpg', basePrice: 1099, material: 'Brass & Marble' },
  '24': { tagline: 'Ekadashi, Pradosh, Chhath & Pitru Tarpan Kits', asset: 'satyanarayan-kit.jpg', basePrice: 599, material: 'Complete Kit' },
  '25': { tagline: 'Gauri Shankar Rudraksha, Sphatik & Mantra Lockets', asset: 'rudraksha-mala.jpg', basePrice: 449, material: 'Natural Crystal & Seed' },
  '26': { tagline: 'Temple Pillars, Brass Domes, Bells & Rangoli Setup', asset: 'home-mandir.jpg', basePrice: 699, material: 'Wood & Brass' },
  '27': { tagline: 'Upanishads, Vedas, Stotras & Digital Mantra Players', asset: 'sacred-grantha.jpg', basePrice: 249, material: 'Print & Electronics' },
  '28': { tagline: 'Chimneys, Netras, Sankalp Plates & Grinding Stones', asset: 'chandan-stone.jpg', basePrice: 249, material: 'Brass & Stone' },
  '29': { tagline: 'Marble & Wood Temple Pillars, Deep Stambh & Dhwaja', asset: 'home-mandir.jpg', basePrice: 1899, material: 'Marble & Teak' },
  '30': { tagline: 'Cotton & Silk Dhotis, Sarees, Angavastram & Asans', asset: 'vivah-kit.jpg', basePrice: 499, material: 'Cotton & Silk' },
  '31': { tagline: 'Maharashtrian, Bengali, Gujarati & South Indian Pooja', asset: 'brass-bhog-plate.jpg', basePrice: 599, material: 'Regional Craft' },
  '32': { tagline: 'Pure Silver & Heirloom Brass Pooja Offerings & Gift Sets', asset: 'steel-thali.jpg', basePrice: 2499, material: 'Silver & Brass' },
  '33': { tagline: 'Vivah, Griha Pravesh, Namkaran & Sanskar Kits', asset: 'diwali-puja-kit.jpg', basePrice: 1299, material: 'Complete Trunk' },
};

function pickAsset(name, catCode) {
  const n = name.toLowerCase();
  if (/(kumkum|roli|sindoor|abir|gulal|rangoli|bhasma|vibhuti)/.test(n)) return 'kumkum-tilak.jpg';
  if (/(haldi dani|kumkum storage|chandan dani|sindoor dani|storage box|organiser)/.test(n)) return 'haldi-turmeric.jpg';
  if (/(haldi|turmeric)/.test(n) && !/(kit)/.test(n)) return /whole/.test(n) ? 'wild-turmeric-chandan.jpg' : 'haldi-turmeric.jpg';
  if (/(grinding stone|chandan paste|gopi chandan)/.test(n)) return 'chandan-stone.jpg';
  if (/(chandan|sandalwood)/.test(n) && !/(mala|agarbatti|dhoop|counter)/.test(n)) return 'wild-turmeric-chandan.jpg';
  if (/(akshat|barley|jau|havan rice|navadhanya|kheel)/.test(n)) return 'akshat-rice.jpg';
  if (/(gangajal|narmada jal|sacred pooja water|water sprinkler)/.test(n)) return 'sacred-water-ittar.jpg';
  if (/(ittar|fragrance oil)/.test(n)) return 'pooja-ittar.jpg';
  if (/(rose|gulab)/.test(n) && !/(dhoop|agarbatti)/.test(n)) return 'gulab-jal.jpg';
  if (/(mauli|kalawa|sacred thread|raksha sutra|winding holder)/.test(n)) return 'cotton-batti.jpg';
  if (/(janeu|yagyopavit|batti|wick)/.test(n)) return 'janeu-thread.jpg';
  if (/(ghee)/.test(n) && !/(diya|wicks)/.test(n)) return 'cow-ghee.jpg';
  if (/(sesame oil|mustard oil|diya oil|panchdeep)/.test(n)) return 'pooja-oils.jpg';
  if (/(coconut)/.test(n) && !/(holder|stand|cover|grater)/.test(n)) return 'coconut-oil-coconut.jpg';
  if (/(kapoor dani|dhoop burner|dhoop dani|dhunuchi)/.test(n)) return 'kapoor-dani.jpg';
  if (/(camphor|kapoor)/.test(n)) return 'camphor-tablets.jpg';
  if (/(agarbatti|dhoop|sambrani|loban|guggul)/.test(n)) return 'incense-agarbatti.jpg';
  if (/(diya|deep|vilakku|nilavilakku|deepak|jyot|chimney)/.test(n) && !/(thali|plate)/.test(n)) return 'brass-diya.jpg';
  if (/(panchpatra|panchapatram|achmani|uddharini|spoon|sruva|tarpan spoon)/.test(n)) return 'panchpatra-achmani.jpg';
  if (/(ghanti|bell|damru)/.test(n) && !/(audio|speaker)/.test(n)) return 'brass-ghanti.jpg';
  if (/(shankh)/.test(n) && !/(stand|pola)/.test(n)) return 'shankh-conch.jpg';
  if (/(steel|silver).*(thali|plate|kalash|panchpatra|bell|diya|bowl|spoon|aarti|patra|stand|chowki|pot)/.test(n)) return 'steel-thali.jpg';
  if (/(bhog|aarti plate|taat|tray|sup|patta silver bowl)/.test(n)) return 'brass-bhog-plate.jpg';
  if (/(urli|uruli|abhishek pot|water pot|jal patra|arghya|katori|ghot|tambya|abhishek vessel|lota)/.test(n)) return 'brass-urli-vessel.jpg';
  if (/(thali|kalash|container set|cleaning powder|brush)/.test(n)) return 'brass-thali.jpg';
  if (/(counter|counting beads)/.test(n)) return 'digital-counter.jpg';
  if (/(audio|speaker)/.test(n)) return 'chanting-audio-bell.jpg';
  if (/(rudraksha|tulsi mala|kanthi|sphatik|kamal gatta|vaijayanti|mala|bracelet|beads|pendant|locket|bangles|shringi)/.test(n) && !/(garland|bag|box|pouch)/.test(n)) return 'rudraksha-mala.jpg';
  if (/(durva|grass)/.test(n)) return 'durva-grass.jpg';
  if (/(flower|marigold|jasmine|hibiscus|lotus|bel patra|tulsi leaves|mango leaves|ashoka|banana|garland|toran|basket)/.test(n) && !/(pot|vase)/.test(n)) return 'flowers-tulsi-leaves.jpg';
  if (/(panchmeva|makhana|almonds|cashew|raisins|dates|panchamrit|modak|prasad box|prasad tray|prasad pack|prasad counter)/.test(n)) return 'panchmeva-prasad.jpg';
  if (/(mishri|batasha|sugar|jaggery|supari|cloves|cardamom|kolam|sesame seeds)/.test(n)) return 'vrat-flours-salt.jpg';
  if (/(copper havan)/.test(n)) return 'copper-havan-kund.jpg';
  if (/(havan|samidha|herbs|gomay)/.test(n)) return 'brass-havan-kund.jpg';
  if (/(tilak stamp|coin|yantra|symbol|charan paduka|mukut|crown|jewellery|haar|bansuri|payal|bajuband|netra)/.test(n)) return 'tilak-stamps-coins.jpg';
  if (/(shivling|shiv|rudrabhishek|rudra|trishul|nandi|ardhanarishwar|laddu gopal|bal gopal|krishna|radha)/.test(n) && !/(book|chalisa|kit|frame|dress|poshak|dhoti|pitambar|jhula|swing|vastra|lehenga)/.test(n)) return 'shivling-shiva.jpg';
  if (/(murti|idol|statue|ganesh|hanuman|durga|lakshmi|saraswati|parvati|kali|vishnu|ram|surya|shani|dattatreya|shaligram|garuda|kamdhenu|kalpavriksha|patachitra)/.test(n) && !/(kit|frame|book|crown|vastra|jewellery|mala)/.test(n)) return 'marble-idols-yantra.jpg';
  if (/(book|gita|ramcharitmanas|ramayana|puran|saptashati|chalisa|sahasranama|sundarkand|sangrah|katha|panchang|upanishad|vedas|sutra|vashishtha|hridayam|stotra|atharvashirsha|kavach|cards|calendar)/.test(n)) return 'sacred-grantha.jpg';
  if (/(satyanarayan|ekadashi|pradosh|somvar|mangalvar|shukravar|santoshi|vrat)/.test(n)) return 'satyanarayan-kit.jpg';
  if (/(navratri|durga ashtami|garba|mata|devi)/.test(n)) return 'navratri-kit.jpg';
  if (/(diwali|dhanteras|lakshmi|kuber|navratna|gomti|kaudi|cowrie|sankalp|panchaloha)/.test(n)) return 'kuber-yantra-kit.jpg';
  if (/(vivah|wedding|dhoti|saree|poshak|dress|lehenga|pitambar|chunri|vastra|chola|angavastram|uttariya|kurta|dupatta|shawl|aasan|cover|curtain|mat|bedding|pillow|blanket|bedsheet|handkerchief|flag|backdrop)/.test(n)) return 'vivah-kit.jpg';
  if (/(mandir|temple|chowki|bajot|singhasan|jhula|swing|pillar|arch|dome|frame|lighting|led|wall hanging|mirror|umbrella|halo|tiles|panels|platform|railing|name plate|donation box|stand)/.test(n)) return 'home-mandir.jpg';
  if (/(kit|hamper)/.test(n)) return 'festival-pooja-kit.jpg';

  return (CATEGORY_META[catCode] && CATEGORY_META[catCode].asset) || 'festival-pooja-kit.jpg';
}

function estimatePricing(name, catCode, id) {
  const n = name.toLowerCase();
  const base = CATEGORY_META[catCode]?.basePrice || 199;
  let mrp = base + ((id * 37) % Math.max(40, Math.round(base * 0.45)));

  if (/(silver|marble home mandir|granite|marble deep stambh|marble singhasan|marble temple door|wooden home mandir|complete family ritual|premium pooja gift hamper)/.test(n)) {
    mrp = 3499 + ((id * 419) % 11000);
  } else if (/(brass temple|portable pooja mandir|marble .* murti|brass .* statue|ram darbar|vishnu lakshmi|brass krishna jhula|rudrabhishek|griha pravesh|vivah pooja|maha ganapati havan|havan kund)/.test(n)) {
    mrp = 1499 + ((id * 271) % 3800);
  } else if (/(kit|hamper|set|chowki|bajot|singhasan|saree|kurta|dhoti|brass|copper|shivling|murti|yantra|idol|jhula)/.test(n)) {
    mrp = Math.max(mrp, 499 + ((id * 113) % 1400));
  } else if (/(sticker|wick|batti|matchbox|cotton|thread|mauli|janeu|kumkum|haldi|roli|sindoor|akshat|batasha|mishri|card|book|chalisa)/.test(n)) {
    mrp = Math.min(mrp, 49 + ((id * 29) % 210));
  }

  mrp = Math.max(39, Math.round(mrp / 10) * 10 - 1);
  const discountPct = 14 + ((id * 3) % 19); // 14% to 32%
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
  if (/(book|gita|puran|ramayana|ramcharitmanas|chalisa|saptashati|sahasranama|sundarkand|sangrah|katha|panchang|calendar|upanishad|vedas|sutra|vashishtha|hridayam|stotra|atharvashirsha|kavach)/.test(n)) return '1 Hardbound Book';
  if (/(kit|hamper)/.test(n)) return '1 Complete Kit';
  if (/(set|pair|collection|coins|seeds|stones|beads)/.test(n)) return '1 Complete Set';
  return '1 Piece';
}

function parseCatalog() {
  const lines = MASTER_TEXT.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const categories = [];
  const products = [];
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
      const baseSlug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      let slug = baseSlug;
      if (usedSlugs.has(slug)) slug = `${baseSlug}-${id}`;
      usedSlugs.add(slug);

      const sku = `DK-${currentCat.code}-${String(id).padStart(3, '0')}`;
      const asset = pickAsset(name, currentCat.code);
      const { priceInr, mrp, discountPct } = estimatePricing(name, currentCat.code, id);
      const unit = pickUnit(name);
      const rating = Number((4.6 + ((id % 5) * 0.1)).toFixed(1));
      const reviewCount = 18 + ((id * 13) % 180);
      const meta = CATEGORY_META[currentCat.code];

      products.push({
        id,
        slug,
        sku,
        categoryCode: currentCat.code,
        categorySlug: currentCat.slug,
        categoryName: currentCat.name,
        name,
        priceInr,
        mrp,
        discountPct,
        unit,
        material: meta.material,
        rating,
        reviewCount,
        inStock: true,
        image: `/images/devkalash/${asset}`,
      });
    }
  }

  return { categories, products };
}

const { categories, products } = parseCatalog();

// Sanity assertions
if (categories.length !== 33) {
  throw new Error(`Expected 33 categories, got ${categories.length}`);
}
if (products.length !== 700) {
  throw new Error(`Expected 700 products, got ${products.length}`);
}

const outDir = path.join(ROOT, 'data');
fs.mkdirSync(outDir, { recursive: true });
const outPath = path.join(outDir, 'devkalash-700.json');
fs.writeFileSync(outPath, JSON.stringify({ brand: 'DevKalash', totalCategories: categories.length, totalProducts: products.length, categories, products }, null, 2));
console.log(`Generated ${outPath}: ${categories.length} categories, ${products.length} products.`);
