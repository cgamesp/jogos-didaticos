import sys
from PIL import Image
ids=sys.argv[2:];o=Image.new('RGB',(1280,360*len(ids)))
for j,i in enumerate(ids):
  for k,s in enumerate('ab'):
    try:o.paste(Image.open(f'/tmp/v_{i}_{s}.jpg').resize((640,360)),(k*640,j*360))
    except Exception as e:print(e)
o.save(sys.argv[1],quality=85)
