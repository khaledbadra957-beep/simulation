/* Inspire Physics, Grade 9, Module 4. Printed page references.
 Q1: Combining Forces, p. 88 — two opposite pushes of 100 N; net force 0 N.
 Q2: Practice 31, p. 103 — qualitative, no given values.
 Q3: Practice 8, p. 91 — 35 N east, 42 N east, 53 N west; 24 N east.
 Q4: Example 1, p. 92 — 0.30 kg, 11.0 N and 10.0 N; 3.3 m/s².
 Q5: Example 2, p. 96 — 300.0 g = 0.3000 kg; g = 9.8 N/kg; 2.9 N.
 Q6: Practice 16, p. 96 — 4.0 kg; g = 9.8 N/kg from Example 2; 39 N.
 Q7: Example 3, p. 98 — 75.0 kg, 2.00 m/s² up, g = 9.8 N/kg.
 CHECK: p. 98 gives 855 N in the worked calculation and 885 N in the prose.
 Q7 asks for the comparison only. The reading rises in either case.
 Q8: Practice 21c, p. 99 — 2.0 m/s² down; 75.0 kg and g = 9.8 N/kg from p. 98; 5.9 × 10² N.
 Q9: Terminal Velocity, p. 100 — about 60 m/s before opening; balanced forces give 0 m/s².
 Q10: Check Your Progress 22, p. 100 — qualitative, no given values.
 Q11: Example 4, p. 103 — 0.18 kg, g = 9.8 N/kg; 1.8 N.
 Q12: Practice 30, p. 103 — qualitative, no given values.
 Wrong answers are calculated from common mistakes or describe common misconceptions.
*/
const GEN=[
 ()=>['Two people push the same table with 100 N each in opposite directions. Which horizontal free-body diagram is correct?',['Two equal arrows in opposite directions','Two equal arrows in the same direction','One arrow in the direction of the first push','No arrows because the pushes balance'],0,'Draw both pushes on the table. Fnet = 100 − 100 = 0 N.'],
 ()=>['A ball is moving up just after it leaves your hand. Ignore air resistance. What belongs on its free-body diagram?',['One downward arrow for gravity','One upward arrow because the ball moves up','An upward push from your hand and downward gravity','No arrows until the ball starts falling'],0,'Your hand no longer touches the ball. Earth still pulls it down.'],
 ()=>['Two sled dogs pull east with 35 N and 42 N. Another pulls west with 53 N. What is the net force?',['24 N east','24 N west','130 N east','77 N east'],0,'Take east as positive. Fnet = 35 + 42 − 53 = 24 N east.'],
 ()=>['Two students pull a 0.30 kg pillow in opposite directions with forces of 11.0 N and 10.0 N. What is its acceleration?',['3.3 m/s² toward the stronger pull','3.3 m/s² toward the weaker pull','7.0 × 10¹ m/s² toward the stronger pull','0.30 m/s² toward the stronger pull'],0,'Toward the stronger pull, a = Fnet/m = (11.0 − 10.0) ÷ 0.30 = 3.3 m/s².'],
 ()=>['A hand holds a 300.0 g brass cylinder still. How much upward force does the hand exert? Use g = 9.8 N/kg.',['2.9 N','2.9 × 10³ N','0.31 N','0 N'],0,'The forces balance. The hand pushes up with W = mg = 0.3000 × 9.8 ≈ 2.9 N.'],
 ()=>['A 4.0 kg watermelon rests on a scale. What does the scale read? Use g = 9.8 N/kg.',['39 N','4.0 N','0.41 N','0 N'],0,'The upward scale force balances the weight. W = mg = 4.0 × 9.8 ≈ 39 N.'],
 ()=>['A 75.0 kg person stands on a scale. The elevator starts from rest and accelerates upward at 2.00 m/s². How does the reading compare with the reading at rest?',['It is greater','It is smaller','It stays the same','It falls to zero'],0,'Fscale − W = ma. The acceleration is up, so Fscale > W.'],
 ()=>['A 75.0 kg person stands on a scale in an elevator. The elevator speeds up downward at 2.0 m/s². What does the scale read? Use g = 9.8 N/kg.',['5.9 × 10² N','8.9 × 10² N','7.4 × 10² N','1.5 × 10² N'],0,'Take up as positive. Fscale = m(g − 2.0) = 75.0 × (9.8 − 2.0) ≈ 5.9 × 10² N.'],
 ()=>['A skydiver falls at a steady 60 m/s before opening the parachute. How do the forces compare?',['Upward drag equals downward weight','Downward weight is greater than drag','Upward drag is greater than weight','There is no drag at a steady speed'],0,'The velocity is constant, so a = 0 and Fnet = 0. Drag balances weight.'],
 ()=>['A skydiver falls at terminal velocity. Just after the parachute opens, which way is the acceleration?',['Up, while the skydiver is still moving down','Down, because the skydiver is still falling','There is no acceleration, because the speed cannot change','Up, and the skydiver immediately moves up'],0,'Opening the parachute increases upward drag above weight. Fnet points up, so the fall slows.'],
 ()=>['A softball has a mass of 0.18 kg. Earth pulls it with gravity. How hard does the softball pull on Earth? Use g = 9.8 N/kg.',['1.8 N toward the softball','1.8 N away from the softball','0 N, because the softball is small','0.18 N toward the softball'],0,'Earth pulls the ball with mg = 0.18 × 9.8 ≈ 1.8 N. The ball pulls Earth equally in the opposite direction.'],
 ()=>['A suitcase sits on a luggage cart. What is the third-law partner to the cart pushing up on the suitcase?',['The suitcase pushes down on the cart','Earth pulls down on the suitcase','The floor pushes up on the cart','The cart pushes down on the floor'],0,'Swap the two objects and reverse the direction. The suitcase pushes down on the cart.']
];
