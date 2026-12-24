// 钟楼坡道：x -28 连接 h4.2 平台，x -20 到地面 0
makeRamp(-24, -88, 8, 4, 'x', 1, 4.2, 0);

// 删除原来的 tg 重复钟楼代码块，只留 addInteractable('bell_graveyard', ...)

// 感染源移出房屋
createNest(-10, -21, 240, 'v0');
createNest( 10, -21, 240, 'v1');
createNest( -9, -86, 280, 'g0');
createNest(  9, -86, 280, 'g1');
createNest( -8, -122, 300, 'c0');
createNest(  8, -122, 300, 'c1');
// mountain_road 钟楼坡道 x 16(h2) -> x 24(h5)，方向正确
makeRamp(20, -94, 8, 4, 'x', 1, 2.0, 5.0);
// 同样删除重复 tg 钟楼块