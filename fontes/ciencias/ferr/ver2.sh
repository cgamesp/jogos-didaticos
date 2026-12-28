cd ~/ferr; node ver2.cjs "$1"; python3 -c "
from PIL import Image,glob
" 2>/dev/null; python3 -c "
from PIL import Image;import json,sys
n=len(json.loads(sys.argv[1]));w=Image.new('RGB',(1920,540*((n+1)//2)))
for i in range(n): w.paste(Image.open(f'/tmp/v{i}.jpg').resize((960,540)),(960*(i%2),540*(i//2)))
w.save('/tmp/a.jpg',quality=90)" "$1"
