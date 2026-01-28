var CGameSingle = function(oData){

    CGameBase.call(this, oData);
    
    this._init();
    
};

CGameSingle.prototype = Object.create(CGameBase.prototype);

CGameSingle.prototype._init = function(){
    CGameBase.prototype._init();
    this._startGame();
};

CGameSingle.prototype._startGame = function(){
    this._initCharacters();
    this._oEndPanel.addEventListener(ON_BACK_MENU, this.onExit, this);
    this._oEndPanel.addEventListener(ON_CHECK, this.checkBoard, this);
    this._oEndPanel.addEventListener(ON_RESTART, this.onConfirmRestart, this);
};

CGameSingle.prototype._onCharacterRelease = function(iIndex){
    s_oGame.chooseCharactersToGuess(iIndex);

    if(this._iStartingPlayer === 0){
        this._oInterface.showMsgBox(TEXT_PLAYER_TURN);
    }

    this._oInterface.enableQuestionGUI();
};

CGameSingle.prototype.chooseCharactersToGuess = function(iIndex){
    this._iPlayerCharacter = iIndex;

    //CHOOSE CPU CHARACTER
    this._iOpponentCharacter = Math.floor((Math.random() * (NUM_CHARACTER-1)));
    this._oInterface.setCharacters(this._iPlayerCharacter);

    this.disableCharacter();
    
    if(this._iStartingPlayer === 0){
        this._oThinking.hide();
        this._oInterface.showMsgBox(TEXT_PLAYER_TURN);
        this._oInterface.enableQuestionGUI();
    }else {
        this._oThinking.show();
        setTimeout(function(){s_oGame.cpuAskQuestion()},TIME_CPU_QUESTION);
    }

    //this._gameOver();
};

CGameSingle.prototype.onPlayerAsking = function(iCurQuestion,iQuestionIndex){
    this._oThinking.show();
    this._oThinking.setMsg(this._aPlayerQuestions[iCurQuestion].question);
    
    setTimeout(function(){
        s_oGame.playerAskQuestion(iCurQuestion,iQuestionIndex);
    },TIME_CPU_QUESTION);
};

CGameSingle.prototype.playerAskQuestion = function(iCurQuestion,iQuestionIndex){
    //this._oThinking.setMsg(TEXT_THINKING);
    this._oThinking.hide();
    
    var aCharacters = s_oGuessSettings.getCharacterLinked(iQuestionIndex);
    var bFound = this.checkIfCharacterInArray(this._iOpponentCharacter,aCharacters);

    var iNumSelectable = this.findDeselectedCharacter();

    var iNumCharacterDeselected = 0;
    if(bFound){
        for(var k=0;k<this._aOpponentCharacters.length;k++){
            if( this.checkIfCharacterInArray(k,aCharacters) === false && this._aOpponentCharacters[k].isUnselectable() === false ){
               this._aOpponentCharacters[k].unselect();
               iNumCharacterDeselected++;

            }
        }
    }else{
        for(var k=0;k<aCharacters.length;k++){
            if(this._aOpponentCharacters[aCharacters[k]].isUnselectable() === false){
                this._aOpponentCharacters[aCharacters[k]].unselect();
                iNumCharacterDeselected++;
            }
        }
    }

    var iPerc = (iNumCharacterDeselected * 100)/iNumSelectable;

    if(iPerc > 60){
        this._oInterface.showEncouragement(TEXT_ENCOURAGEMENT_3);
        this._iScore += 100;
    }else if (iPerc > 40){
        this._oInterface.showEncouragement(TEXT_ENCOURAGEMENT_2);
        this._iScore += 40;
    }else if(iPerc > 26){
        this._oInterface.showEncouragement(TEXT_ENCOURAGEMENT_1);
        this._iScore += 10;
    }

    this._oInterface.refreshScore(this._iScore);

    //REMOVE THIS QUESTION FROM LIST
    this._aPlayerQuestions.splice(iCurQuestion,1);

    setTimeout(function(){
        s_oGame._oThinking.show();
        s_oGame._oThinking.setMsg(TEXT_THINKING);
        s_oGame.checkNextRound();
    }, TIME_CPU_QUESTION);
};

CGameSingle.prototype.checkNextRound = function(){
    if(this.checkIfPlayerWins()){
        this._win();
    }else{
        var oParent = this;
        setTimeout(function(){oParent.cpuAskQuestion()},TIME_CPU_QUESTION);
    }
};

CGameSingle.prototype.checkIfPlayerReplyIsCorrect = function(bReply){
    var aCharacters = s_oGuessSettings.getCharacterLinked(this._iCurOpponentQuestion);

    var bFound = this.checkIfCharacterInArray(this._iPlayerCharacter,aCharacters);

    if(bFound !== bReply){
        //USER GAVE THE WRONG ANSWER
        this._oInterface.showWrongReply();
    }else{
        if(bFound){
            for(var k=0;k<this._aPlayerCharacters.length;k++){
                if( this.checkIfCharacterInArray(k,aCharacters) === false ){
                    this._aPlayerCharacters[k].gotoAndStop("disable");
                }
            }
        }else{
            for(var k=0;k<aCharacters.length;k++){
                this._aPlayerCharacters[aCharacters[k]].gotoAndStop("disable");
            }
        }

        this._oInterface.hideOpponentPanel();

        if(this.checkIfOpponentWins()){
            this._gameOver();
        }else{
            this._oInterface.enableQuestionGUI();
        }
    }
};

CGameSingle.prototype._gameOver = function(){  
    playSound("gameover",1,false);

    this._oThinking.hide();
    
    this._oEndPanel.show(TEXT_LOSE,TEXT_CPU_CHARACTER,this._iOpponentCharacter,this._iScore);
    $(s_oMain).trigger("end_level",1);
    
    s_oCrazyApiManager.setGamePlayStart(false);
};

CGameSingle.prototype._win = function(){
    playSound("win",1,false);

    this._iScore += 500;
    this._oInterface.refreshScore(this._iScore);

    this._oThinking.hide();

    this._oEndPanel.show(TEXT_WIN,TEXT_CPU_CHARACTER,this._iOpponentCharacter,this._iScore);
    
    s_oCrazyApiManager.setGamePlayStart(false);
    s_oCrazyApiManager.setHappyTime();
};

CGameSingle.prototype.checkBoard = function(){ 
    
    var oClickPanel = new createjs.Shape();
    oClickPanel.graphics.beginFill("rgba(0,0,0,0.4)").drawRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    oClickPanel.on("click", s_oGame.returnToEndPanel, s_oGame, true, oClickPanel);
    s_oStage.addChild(oClickPanel);
    
    this._oEndPanel.hide();
};

CGameSingle.prototype.returnToEndPanel = function(evt, oClickPanel){ 
    s_oStage.removeChild(oClickPanel);
    this._oEndPanel.reShow();
};

CGameSingle.prototype.onConfirmRestart = function(){ 
    this._oEndPanel.hide();
    
    s_oGame.restart();
};