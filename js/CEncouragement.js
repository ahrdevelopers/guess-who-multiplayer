function CEncouragement(iX,iY){
    var _oMsgText;
    var _oMsgTextBack;
    var _oContainer;
    
    this._init = function(iX,iY){
        _oContainer = new createjs.Container();
        _oContainer.x = iX;
        _oContainer.y = iY;
        s_oStage.addChild(_oContainer);
        
        var oSprite = s_oSpriteLibrary.getSprite('encouragment');
        var oBg = createBitmap(oSprite);
        _oContainer.addChild(oBg);
        
        _oMsgTextBack = new createjs.Text("","70px "+FONT_GAME, "#000");
        _oMsgTextBack.x = oSprite.width/2 + 2;
        _oMsgTextBack.y = 72; 
        _oMsgTextBack.textAlign = "center";
        _oMsgTextBack.textBaseline = "alphabetic";
        _oContainer.addChild(_oMsgTextBack);
        
        _oMsgText = new createjs.Text("","70px "+FONT_GAME, "#FFCC00");
        _oMsgText.x = oSprite.width/2;
        _oMsgText.y = 70; 
        _oMsgText.textAlign = "center";
        _oMsgText.textBaseline = "alphabetic";
        _oContainer.addChild(_oMsgText);
        
        
    };
    
    this.show = function(szText){
        _oMsgTextBack.text = szText;
        _oMsgText.text = szText;
        
        var oParent = this;
        createjs.Tween.get(_oContainer).to({y:50}, 500,createjs.Ease.quartOut).call(function(){setTimeout(function(){oParent.hide();},1000 )}); 
    };
    
    this.hide = function(){
        createjs.Tween.get(_oContainer).to({y:-200}, 1000,createjs.Ease.quartOut);
    };
    
    this._init(iX,iY);
}