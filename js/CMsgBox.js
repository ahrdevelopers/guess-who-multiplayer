function CMsgBox(){
    var _oBg;
    var _oMsgText;
    var _oButOk;
    var _oContainer;
    var _oListener;
    
    this._init = function(){
        _oContainer = new createjs.Container();
        _oContainer.alpha = 0;
        _oContainer.visible = false;
        s_oStage.addChild(_oContainer);
        
        _oBg = createBitmap(s_oSpriteLibrary.getSprite('msg_box'));
        _oListener = _oBg.on("click", function () {});
        _oContainer.addChild(_oBg);
        
        _oMsgText = new createjs.Text(TEXT_SCORE,"64px "+FONT_GAME, "#FF6699");
        _oMsgText.x = CANVAS_WIDTH/2; 
        _oMsgText.y = 250;
        _oMsgText.lineHeight = 65;
        _oMsgText.textAlign = "center";
        _oMsgText.lineWidth = 480;
        _oContainer.addChild(_oMsgText);

        var oSprite = s_oSpriteLibrary.getSprite('but_confirm');
        _oButOk = new CGfxButton((CANVAS_WIDTH/2),470,oSprite,_oContainer);
        _oButOk.addEventListener(ON_MOUSE_UP, this._onOk, this);
        _oButOk.trembleAnimation();
        
        //_oContainer.addChild(_oButOk.getSprite());
    };
    
    this.unload = function(){
        s_oStage.removeChild(_oContainer);
        _oBg.off("click",_oListener);
        
        _oButOk.unload();
    };
    
    this.show = function(szText){
        _oMsgText.text = szText;
        
        _oContainer.visible = true;
        createjs.Tween.get(_oContainer).to({alpha:1}, 400);
    };
    
    this.hide = function(){
        _oContainer.visible = false;
        _oContainer.alpha = 0;
        
        s_oCrazyApiManager.setGamePlayStart(true);
    };
    
    this._onOk = function(){
        this.hide();
    };
    
    this._init();
}