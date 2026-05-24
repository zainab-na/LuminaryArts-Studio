const pricingData = {
  '2d':          { basic: '$15', standard: '$35', pro: '$70',
    bf: ['1 character','Simple style','2 revisions','3–5 day delivery','JPG/PNG'],
    sf: ['Up to 3 characters','Detailed style','4 revisions','5–7 day delivery','PSD + PNG'],
    pf: ['Unlimited revisions','Premium quality','Source files','Priority delivery','All formats'] },
  '3d':          { basic: '$40', standard: '$90', pro: '$180',
    bf: ['1 simple model','Basic textures','2 revisions','7 day delivery','OBJ/FBX'],
    sf: ['Up to 2 models','Full texturing','4 revisions','10 day delivery','All 3D formats'],
    pf: ['Complex models','Rigging included','Unlimited revisions','Priority','Source files'] },
  'illustration':{ basic: '$20', standard: '$45', pro: '$90',
    bf: ['1 illustration','Simple style','2 revisions','3 day delivery','JPG/PNG'],
    sf: ['2 illustrations','Detailed art','4 revisions','5 day delivery','PSD + PNG'],
    pf: ['Multiple scenes','Premium detail','Unlimited revisions','Priority','All files'] },
  'graphic':     { basic: '$10', standard: '$25', pro: '$55',
    bf: ['1 design','Basic layout','2 revisions','2 day delivery','JPG/PNG'],
    sf: ['Up to 3 designs','Professional layout','4 revisions','3 day delivery','PDF + PNG'],
    pf: ['Unlimited designs','Brand kit','Unlimited revisions','Priority','All formats'] },
  'merchandise': { basic: '$12', standard: '$28', pro: '$55',
    bf: ['1 product design','Simple art','2 revisions','3 day delivery','PNG'],
    sf: ['Up to 3 designs','Detailed art','4 revisions','4 day delivery','PNG + PDF'],
    pf: ['Unlimited designs','Premium art','Unlimited revisions','Priority','Print-ready files'] },
  'book':        { basic: '$18', standard: '$40', pro: '$80',
    bf: ['Front cover only','Simple layout','2 revisions','4 day delivery','JPG/PDF'],
    sf: ['Cover + back','Full layout','4 revisions','6 day delivery','Print-ready PDF'],
    pf: ['Full book design','Typography kit','Unlimited revisions','Priority','All formats'] }
};

function showPricing(category) {
  const d = pricingData[category];
  if (!d) return;
  document.getElementById('basicPrice').textContent = d.basic;
  document.getElementById('standardPrice').textContent = d.standard;
  document.getElementById('proPrice').textContent = d.pro;
  ['basic','standard','pro'].forEach(tier => {
    const key = tier === 'basic' ? 'bf' : tier === 'standard' ? 'sf' : 'pf';
    document.getElementById(tier+'Features').innerHTML = d[key].map(f => `<li>${f}</li>`).join('');
  });
}