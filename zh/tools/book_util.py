import os
H=os.path.dirname(os.path.abspath(__file__)); B="node_modules/"
CSS="".join(f'<link rel=stylesheet href="{B}{x}">' for x in ["lxgw-wenkai-webfont/lxgwwenkai-regular.css","@fontsource/jua/index.css","@fontsource/andika/index.css","@fontsource/ibm-plex-sans-kr/400.css","@fontsource/ibm-plex-sans-kr/600.css"])+"<style>"+open(H+"/book.css").read()+open(H+"/course_book.css").read()+"</style>"
