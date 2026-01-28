var CGameBase = function(oData){

    this._iScore;
    this._iSafeCounter;
    this._iStartingPlayer;
    this._iPlayerCharacter;
    this._iOpponentCharacter;
    this._iCurOpponentQuestion;
    this._aPlayerQuestions;
    this._aOpponentQuestions;
    this._aOpponentCharacters;
    this._aPlayerCharacters;
    this._aOpponentHistoryQuestion;
    
    this._oBg;
    this._oInterface;
    this._oEndPanel;
    this._oThinking;
    this._oCharacterContainer;
    
    TIME_CPU_QUESTION = 1500;
};

CGameBase.prototype._init = function(){
    this._iScore = 0;
    this._iStartingPlayer = 0;
    this._iSafeCounter = 0;

    this._oBg = createBitmap(s_oSpriteLibrary.getSprite('bg_game'));
    s_oStage.addChild(this._oBg);

    this._oCharacterContainer = new createjs.Container();
    s_oStage.addChild(this._oCharacterContainer);

    this._oInterface = new CInterface();

    this._aPlayerQuestions = new Array();
    this._aOpponentQuestions = new Array();
    for(var i=0;i<s_oGuessSettings.getNumQuestions();i++){
        this._aPlayerQuestions[i] = {question:s_oGuessSettings.getQuestion(i),index:i};
        this._aOpponentQuestions[i] = {question:s_oGuessSettings.getQuestion(i),index:i};
    }

    this._oThinking = new CThinking();

    this._oEndPanel = new CEndPanel(s_oSpriteLibrary.getSprite('msg_box'), s_oStage);

    this._aOpponentHistoryQuestion = new Array();
    $(s_oMain).trigger("start_level",1);
};

CGameBase.prototype.unload = function(){
    for(var i=0; i<this._aOpponentCharacters.length;i++){
        this._aOpponentCharacters[i].unload();
    }

    this._oEndPanel.unload();
    this._oInterface.unload();

    s_oStage.removeAllChildren();  
};

CGameBase.prototype._initCharacters = function(){
    this._aOpponentCharacters = new Array();

    var oCharacter;
    var iX = 301;
    var iY = 12;
    for(var i=0;i<NUM_CHARACTER;i++){
        oCharacter = new CCharacter(iX,iY,i,s_oGuessSettings.getCharacterName(i), this._oCharacterContainer);
        oCharacter.addEventListener(ON_MOUSE_UP, this._onCharacterRelease, this);

        this._aOpponentCharacters[i] = oCharacter;

        if( ( (i+1)%6) === 0){
            iX = 301;
            iY += 165;
        }else{
            iX += 127;
        } 
    }

    this._aPlayerCharacters = new Array();

    var oSprite = s_oSpriteLibrary.getSprite('character_mini');

    var oData = {   
                    images: [oSprite], 
                    // width, height & registration point of each sprite
                    frames: {width: oSprite.width/2, height: oSprite.height, regX: oSprite.width/4, regY: oSprite.height/2}, 
                    animations: {  enable: [0],disable: [1]}
               };

    var oObjSpriteSheet = new createjs.SpriteSheet(oData);

    var iXPos = 1108;
    var iYPos = 640;
    for(var i=0;i<NUM_CHARACTER;i++){
        var oCharacter = createSprite(oObjSpriteSheet, "enable", oSprite.width/4,oSprite.height/2,oSprite.width/2, oSprite.height);
        oCharacter.x = iXPos;
        oCharacter.y = iYPos;
        this._oCharacterContainer.addChild(oCharacter);

        this._aPlayerCharacters[i] = oCharacter;

        if( ( (i+1)%6) === 0){
            iXPos = 1108;
            iYPos += 32;
        }else{
            iXPos += 32;
        }

    }
};

CGameBase.prototype.checkIfCharacterInArray = function(iIndexToFind,aList){

    for(var i=0;i<aList.length;i++){
        if(iIndexToFind === aList[i]){
            return true;
        }
    }

    return false;
};

CGameBase.prototype.findDeselectedCharacter = function(){
    var iCont = 0;
    for(var k=0;k<NUM_CHARACTER;k++){
        if(this._aOpponentCharacters[k].isUnselectable() === false){
            iCont++;
        }
    }

    return iCont;
};



CGameBase.prototype.cpuAskQuestion = function(){
    this._oThinking.hide();
    
    //CHOOSE A QUESTION FOR CPU
    var iRand;
    do{
        iRand = Math.floor((Math.random() * this._aPlayerCharacters.length));
    }while(this._aPlayerCharacters[iRand].currentAnimation === "disable");
    var aIndexes = s_oGuessSettings.getQuestionsRelatedToCharacter(iRand);

    //CLEAR INDEXES ARRAY
    var aNewIndexes = new Array();
    for(var i=0;i<aIndexes.length;i++){
        var bFound = false;
        for(var j=0;j<this._aOpponentHistoryQuestion.length;j++){
            if(aIndexes[i] === this._aOpponentHistoryQuestion[j]){
                bFound = true;
                break;
            }
        }

        if(bFound === false){
            aNewIndexes.push(aIndexes[i]);
        }
    }

    ///IF NOT RELATED QUESTION ARE FOUND, REPEAT THE OPERATION
    if(aNewIndexes.length === 0){
        if(s_oGame._iSafeCounter < 50){
            s_oGame.cpuAskQuestion();
            s_oGame._iSafeCounter++;
            return;
        } else {
            /// JUST ASK A RANDOM QUESTION;
            s_oGame._iSafeCounter = 0;
            aNewIndexes = aIndexes;
        }
    };

    iRand = Math.floor((Math.random() * aNewIndexes.length));
    ///////////////////////////////////////////////
    
    this._iCurOpponentQuestion = this._aOpponentQuestions[aNewIndexes[iRand]].index;

    this._oInterface.showOpponentPanel(this._aOpponentQuestions[aNewIndexes[iRand]].question);

    this._aOpponentHistoryQuestion.push(this._iCurOpponentQuestion);

};



CGameBase.prototype.disableCharacter = function(){
    for(var i=0;i<NUM_CHARACTER;i++){
        this._aOpponentCharacters[i].disable();
    }
};

CGameBase.prototype.enableCharacter = function(){
    for(var i=0;i<NUM_CHARACTER;i++){
        this._aOpponentCharacters[i].enable();
    }
};

CGameBase.prototype.checkIfPlayerWins = function(){
    var iNum = 0;
    for(var i=0;i<NUM_CHARACTER;i++){
        if(this._aOpponentCharacters[i].isUnselectable() === false){
            iNum++;
        }
    }

    if(iNum === 1){
        return true;
    }else{
        return false;
    }
};

CGameBase.prototype.checkIfOpponentWins = function(){
  var iNum = 0;
  for(var i=0;i<NUM_CHARACTER;i++){
      if(this._aPlayerCharacters[i].currentAnimation !== "disable"){
          iNum++;
      }
  }

  if(iNum === 1){
        return true;
    }else{
        return false;
    }
};


CGameBase.prototype.restart = function(){
    this._iSafeCounter = 0;
    this._iScore = 0;
    if(this._iStartingPlayer === 0){
        this._iStartingPlayer = 1;
    } else {
        this._iStartingPlayer = 0;
    }
    
    ////RESET CHAR
    for(var i=0;i<NUM_CHARACTER;i++){
        this._aOpponentCharacters[i].restore();
        this._aPlayerCharacters[i].gotoAndStop("enable");
    }
    
    ////RESET QUESTIONS
    this._aPlayerQuestions = new Array();
    this._aOpponentQuestions = new Array();
    for(var i=0;i<s_oGuessSettings.getNumQuestions();i++){
        this._aPlayerQuestions[i] = {question:s_oGuessSettings.getQuestion(i),index:i};
        this._aOpponentQuestions[i] = {question:s_oGuessSettings.getQuestion(i),index:i};
    }
    this._aOpponentHistoryQuestion = new Array();
    
    this._oInterface.refreshScore(this._iScore);
    this._oInterface.clearCharacters();
    this._oInterface.showMsgBox(TEXT_CHOOSE_CHARACTER);
    
};


CGameBase.prototype.onExit = function(){
    $(s_oMain).trigger("show_interlevel_ad");
    
    this.unload();
    $(s_oMain).trigger("end_session");

    s_oMain.gotoMenu();
    
    s_oCrazyApiManager.showMidAds();
    s_oCrazyApiManager.addEventListener(ON_ADS_STARTED, function(){
        s_oMain.stopUpdate();
    }, this);
    s_oCrazyApiManager.addEventListener(ON_ADS_FINISHED, function(){
        s_oMain.startUpdate();
        s_oCrazyApiManager.hideLoadingPanel();
        
        s_oMain.gotoMenu();
    }, this);
    s_oCrazyApiManager.addEventListener(ON_ADS_ERROR, function(){
        s_oMain.startUpdate();
        
        setTimeout(function(){
            s_oCrazyApiManager.hideLoadingPanel();

            s_oMain.gotoMenu();
        },1000);
    }, this);
};

CGameBase.prototype.getPlayerQuestions = function(iIndex){
    return this._aPlayerQuestions[iIndex];
};

CGameBase.prototype.getNumPlayerQuestions = function(){
    return this._aPlayerQuestions.length;
};